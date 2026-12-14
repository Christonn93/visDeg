import type { Context, Hono } from "hono";

import { ENV } from "../env.server";
import { clientIp, rateLimit } from "../http/rate-limit";
import type { AppEnv } from "../http/request-id";
import { createAuth, getAdminEmails, getDb } from "../services";
import {
	isValidMediaKey,
	MAX_UPLOAD_BYTES,
	validateImageUpload,
} from "./upload-validation";

/** `/api/media/2026/12/<uuid>.jpg` → `2026/12/<uuid>.jpg` */
const MEDIA_PREFIX = /^\/api\/media\//;

function mediaKey(extension: string): string {
	const now = new Date();
	const year = now.getUTCFullYear();
	const month = String(now.getUTCMonth() + 1).padStart(2, "0");
	return `${year}/${month}/${crypto.randomUUID()}.${extension}`;
}

async function isAdmin(c: Context<AppEnv>): Promise<boolean> {
	const db = await getDb();
	const session = await (await createAuth(db)).api.getSession({
		headers: c.req.raw.headers,
	});
	const email = session?.user.email?.toLowerCase() ?? "";
	return email.length > 0 && getAdminEmails().includes(email);
}

/**
 * Bildeopplasting for redaktører.
 *
 * Sikkerhet:
 * - krever innlogget bruker i ADMIN_EMAILS
 * - egen rate-limit per IP
 * - leser filsignaturen, ikke bare klientens Content-Type
 * - avviser SVG (kan inneholde skript)
 * - nøkkelen er en UUID vi lager selv, aldri et filnavn fra klienten
 */
export function registerMediaRoutes(app: Hono<AppEnv>) {
	app.post(
		"/api/media",
		rateLimit({
			binding: ENV.RATE_LIMIT_UPLOAD,
			name: "media-upload",
			keyPrefix: "upload",
			retryAfter: 60,
			message: "For mange opplastinger. Vent litt og prøv igjen.",
		}),
		async (c) => {
			if (!(await isAdmin(c))) {
				return c.json({ error: "Krever administratortilgang" }, 403);
			}

			const contentLength = Number(c.req.header("content-length") ?? "0");
			if (contentLength > MAX_UPLOAD_BYTES + 64 * 1024) {
				return c.json({ error: "Filen er større enn 5 MB" }, 413);
			}

			const form = await c.req.formData();
			const file = form.get("file");
			if (!(file instanceof File)) {
				return c.json({ error: "Mangler fil" }, 400);
			}

			const bytes = new Uint8Array(await file.arrayBuffer());
			const validation = validateImageUpload({
				declaredType: file.type,
				size: file.size,
				bytes,
			});

			if (!validation.ok) {
				return c.json({ error: validation.message }, validation.status);
			}

			const key = mediaKey(validation.extension);
			await ENV.MEDIA.put(key, bytes, {
				httpMetadata: {
					contentType: `image/${validation.format}`,
					cacheControl: "public, max-age=31536000, immutable",
				},
				customMetadata: { uploadedBy: clientIp(c) },
			});

			const { origin } = new URL(c.req.url);
			return c.json({ key, url: `${origin}/api/media/${key}` }, 201);
		}
	);

	app.get("/api/media/*", async (c) => {
		const { pathname } = new URL(c.req.url);
		const key = pathname.replace(MEDIA_PREFIX, "");

		// Bare nøkler i vårt eget format. Stopper sti-triksing og gjetting.
		if (!isValidMediaKey(key)) {
			return c.text("Fant ikke bildet", 404);
		}

		const object = await ENV.MEDIA.get(key);
		if (!object) {
			return c.text("Fant ikke bildet", 404);
		}

		const headers = new Headers();
		object.writeHttpMetadata(headers);
		headers.set("etag", object.httpEtag);
		headers.set("cache-control", "public, max-age=31536000, immutable");
		headers.set("x-content-type-options", "nosniff");
		// Bildene vises på web-domenet, som er en annen origin enn API-et.
		headers.set("cross-origin-resource-policy", "cross-origin");
		headers.set(
			"content-disposition",
			`inline; filename="${key.split("/").pop() ?? "bilde"}"`
		);

		return new Response(object.body, { headers });
	});
}
