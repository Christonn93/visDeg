import { trpcServer } from "@hono/trpc-server";
import { buildIcs } from "@visDeg/api/calendar/ics";
import { loadEventBySlug, loadPublicEvents } from "@visDeg/api/calendar/source";
import { listPublishedPostSlugs } from "@visDeg/api/content/queries";
import { appRouter } from "@visDeg/api/routers/index";
import { stripTrailingSlash } from "@visDeg/api/text/url";
import { Hono } from "hono";
import { cors } from "hono/cors";

import { createContext } from "./context";
import { ENV } from "./env.server";
import { jsonBodyLimit, requireJsonContentType } from "./http/body";
import { csrfGuard } from "./http/csrf";
import { errorHandler, notFoundHandler } from "./http/errors";
import { requestLogger } from "./http/logger";
import { rateLimit } from "./http/rate-limit";
import { type AppEnv, requestId } from "./http/request-id";
import { securityHeaders } from "./http/security-headers";
import { registerMediaRoutes } from "./media/routes";
import { isAllowedOrigin, parseOrigins } from "./origins";
import { registerSeedRoute } from "./seed";
import {
	createAuth,
	getAdminEmails,
	getCalendarConfig,
	getDb,
	getMailRuntime,
} from "./services";
import { buildSitemap } from "./sitemap";

const app = new Hono<AppEnv>();

const allowedOrigins = parseOrigins(ENV.CORS_ORIGIN);

/* ------------------------------- middleware ------------------------------- */
/* Rekkefølgen er viktig, og Hono bruker bare middleware på ruter som
   registreres etter den. Derfor ligger alle `app.use` før rutene. */

app.use("*", requestId());
app.use("*", requestLogger());
app.use("*", securityHeaders());
app.use("*", csrfGuard(allowedOrigins));

app.use(
	"*",
	cors({
		// Reflekter origin bare når den matcher listen, ellers utelates headeren
		// og nettleseren blokkerer – ingen åpen CORS med credentials.
		origin: (origin) =>
			isAllowedOrigin(origin, allowedOrigins) ? origin : null,
		allowMethods: ["GET", "POST", "OPTIONS"],
		allowHeaders: ["Content-Type", "Authorization", "X-Request-Id"],
		exposeHeaders: ["X-Request-Id", "Retry-After"],
		credentials: true,
		maxAge: 86_400,
	})
);

/* ---------------------------------- auth ---------------------------------- */

app.use(
	"/api/auth/*",
	rateLimit({
		binding: ENV.RATE_LIMIT_AUTH,
		name: "auth",
		keyPrefix: "auth",
		retryAfter: 60,
		message: "For mange forsøk. Vent ett minutt og prøv igjen.",
	})
);

app.on(["POST", "GET"], "/api/auth/*", async (c) =>
	(await createAuth()).handler(c.req.raw)
);

/* ---------------------------------- tRPC ---------------------------------- */

app.use("/trpc/*", jsonBodyLimit(256 * 1024));
app.use("/trpc/*", requireJsonContentType());
app.use(
	"/trpc/*",
	rateLimit({
		binding: ENV.RATE_LIMIT_READ,
		name: "trpc",
		keyPrefix: "trpc",
		retryAfter: 60,
		message: "For mange forespørsler. Vent litt og prøv igjen.",
	})
);

// Skriving (kontakt, kundehistorie, seeding) har en strammere grense.
app.use(
	"/trpc/contact.*",
	rateLimit({
		binding: ENV.RATE_LIMIT_WRITE,
		name: "write-contact",
		keyPrefix: "write",
		retryAfter: 60,
		message: "For mange innsendinger. Vent litt og prøv igjen.",
	})
);
app.use(
	"/trpc/testimonial.*",
	rateLimit({
		binding: ENV.RATE_LIMIT_WRITE,
		name: "write-testimonial",
		keyPrefix: "write",
		retryAfter: 60,
		message: "For mange innsendinger. Vent litt og prøv igjen.",
	})
);
app.use(
	"/trpc/admin*",
	rateLimit({
		binding: ENV.RATE_LIMIT_WRITE,
		name: "admin",
		keyPrefix: "write",
		retryAfter: 60,
		message: "For mange forespørsler. Vent litt og prøv igjen.",
	})
);

app.use(
	"/trpc/*",
	trpcServer({
		endpoint: "/trpc",
		router: appRouter,
		// Spread gir et ferskt objekt, som tRPC krever (Record<string, unknown>).
		createContext: async (_opts, context) => ({
			...(await createContext({ context })),
		}),
	})
);

/* --------------------------- opplasting og seeding ------------------------ */

registerMediaRoutes(app);
registerSeedRoute(app);

/* -------------------------------- offentlig -------------------------------- */

const ICS_HEADERS = {
	"content-type": "text/calendar; charset=utf-8",
	"content-disposition": 'inline; filename="visdeg-arrangementer.ics"',
	"cache-control": "public, max-age=300",
};

function siteUrl(): string {
	return stripTrailingSlash(ENV.PUBLIC_SITE_URL?.trim() || "https://visdeg.no");
}

/** Abonnementsfeed: alle kommende arrangementer. */
app.get("/events.ics", async (c) => {
	const events = await loadPublicEvents(getDb(), getCalendarConfig());
	const ics = buildIcs(events, {
		calendarName: "VisDEG arrangementer",
		siteUrl: siteUrl(),
	});
	return c.body(ics, 200, ICS_HEADERS);
});

/** Sitemap fra DB: faste sider + publiserte innlegg og arrangementer. */
app.get("/sitemap.xml", async (c) => {
	const db = getDb();
	const [events, posts] = await Promise.all([
		loadPublicEvents(db, getCalendarConfig()),
		listPublishedPostSlugs(db),
	]);
	const xml = buildSitemap(events, { siteUrl: siteUrl(), posts });
	return c.body(xml, 200, {
		"content-type": "application/xml; charset=utf-8",
		"cache-control": "public, max-age=900",
	});
});

/** Ett arrangement, for «legg til i kalender»-knappen. */
app.get("/events/:slug/calendar.ics", async (c) => {
	const event = await loadEventBySlug(
		getDb(),
		getCalendarConfig(),
		c.req.param("slug")
	);
	if (!event) {
		return c.text("Fant ikke arrangementet", 404);
	}
	const ics = buildIcs([event], {
		calendarName: event.title,
		siteUrl: siteUrl(),
	});
	return c.body(ics, 200, ICS_HEADERS);
});

/**
 * Driftsstatus uten hemmeligheter: sier om admin, e-post, media og kalender er
 * satt opp. Nyttig etter deploy, og etter at noen har endret .env.
 */
app.get("/api/health", (c) => {
	const adminEmails = getAdminEmails();
	const mail = getMailRuntime();
	const calendar = getCalendarConfig();

	return c.json({
		ok: true,
		admin: { configured: adminEmails.length > 0, count: adminEmails.length },
		mail: { configured: mail !== null },
		media: { configured: ENV.MEDIA !== undefined },
		rateLimit: {
			auth: ENV.RATE_LIMIT_AUTH !== undefined,
			write: ENV.RATE_LIMIT_WRITE !== undefined,
			upload: ENV.RATE_LIMIT_UPLOAD !== undefined,
			read: ENV.RATE_LIMIT_READ !== undefined,
		},
		calendar: { source: calendar.source, google: calendar.google !== null },
	});
});

app.get("/", (c) => c.text("OK"));

app.onError(errorHandler);
app.notFound(notFoundHandler);

export default app;
