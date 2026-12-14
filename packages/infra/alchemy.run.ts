import type { InferEnv } from "@alchemy.run/cloudflare";
import {
	D1,
	providers,
	R2,
	RateLimit,
	state,
	Website,
	Worker,
} from "@alchemy.run/cloudflare";
import { Stack } from "alchemy";
import { String as ConfigString, Redacted, withDefault } from "effect/Config";
import { gen } from "effect/Effect";
import "varlock/auto-load";

export const db = D1.Database("database", {
	migrations: "../../packages/db/src/migrations",
});

/** Bilder lastet opp fra admin. EU-jurisdiksjon for personvern. */
export const media = R2.Bucket("media", { jurisdiction: "eu" });

export const server = Worker("server", {
	main: "../../apps/server/src/index.ts",
	compatibility: {
		flags: ["nodejs_compat"],
	},
	env: {
		DB: db,
		MEDIA: media,
		CORS_ORIGIN: ConfigString("CORS_ORIGIN"),
		BETTER_AUTH_SECRET: Redacted("BETTER_AUTH_SECRET"),
		BETTER_AUTH_URL: Worker.URL,
		POLAR_ACCESS_TOKEN: Redacted("POLAR_ACCESS_TOKEN"),
		POLAR_SUCCESS_URL: ConfigString("POLAR_SUCCESS_URL"),
		ADMIN_EMAILS: ConfigString("ADMIN_EMAILS").pipe(withDefault("")),
		EVENTS_SOURCE: ConfigString("EVENTS_SOURCE").pipe(withDefault("local")),
		GOOGLE_CALENDAR_ID: ConfigString("GOOGLE_CALENDAR_ID").pipe(
			withDefault("")
		),
		GOOGLE_CALENDAR_API_KEY: ConfigString("GOOGLE_CALENDAR_API_KEY").pipe(
			withDefault("")
		),
		PUBLIC_SITE_URL: ConfigString("PUBLIC_SITE_URL").pipe(
			withDefault("https://visdeg.no")
		),
		RESEND_API_KEY: ConfigString("RESEND_API_KEY").pipe(withDefault("")),
		CONTACT_TO_EMAIL: ConfigString("CONTACT_TO_EMAIL").pipe(
			withDefault("post@visdeg.no")
		),
		CONTACT_FROM_EMAIL: ConfigString("CONTACT_FROM_EMAIL").pipe(
			withDefault("VisDEG <post@visdeg.no>")
		),
		SEED_TOKEN: ConfigString("SEED_TOKEN").pipe(withDefault("")),

		// Rate limiting håndheves av Cloudflare. Tellerne er per colo, ikke
		// globale, og krever ingen database.
		RATE_LIMIT_AUTH: RateLimit("RATE_LIMIT_AUTH", {
			namespaceId: "1061",
			// Selve innloggingen har strengere grense i Better Auth (10/min);
			// dette er vernet mot flom av sesjonssjekker.
			simple: { limit: 60, period: 60 },
		}),
		RATE_LIMIT_WRITE: RateLimit("RATE_LIMIT_WRITE", {
			namespaceId: "1062",
			simple: { limit: 20, period: 60 },
		}),
		RATE_LIMIT_UPLOAD: RateLimit("RATE_LIMIT_UPLOAD", {
			namespaceId: "1063",
			simple: { limit: 20, period: 60 },
		}),
		RATE_LIMIT_READ: RateLimit("RATE_LIMIT_READ", {
			namespaceId: "1064",
			simple: { limit: 300, period: 60 },
		}),
	},
	dev: {
		port: 3000,
	},
});

export type ServerEnv = InferEnv<typeof server>;

export default Stack(
	"visDeg",
	{
		providers: providers(),
		state: state(),
	},
	gen(function* () {
		const serverWorker = yield* server;
		const webWorker = yield* Website.Vite("web", {
			rootDir: "../../apps/web",
			compatibility: {
				flags: ["nodejs_compat", "global_fetch_strictly_public"],
			},
			env: {
				VITE_SERVER_URL: serverWorker.url.as<string>(),
				VITE_ANALYTICS_PROVIDER: ConfigString("VITE_ANALYTICS_PROVIDER").pipe(
					withDefault("none")
				),
				VITE_ANALYTICS_TOKEN: ConfigString("VITE_ANALYTICS_TOKEN").pipe(
					withDefault("")
				),
				VITE_ANALYTICS_DOMAIN: ConfigString("VITE_ANALYTICS_DOMAIN").pipe(
					withDefault("visdeg.no")
				),
			},
			dev: {
				port: 3001,
			},
		});

		return {
			web: webWorker.url,
			server: serverWorker.url,
		};
	})
);
