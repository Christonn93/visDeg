import type { MiddlewareHandler } from "hono";
import { bodyLimit } from "hono/body-limit";

import type { AppEnv } from "./request-id";

const DEFAULT_MAX_BYTES = 128 * 1024;

/**
 * Avviser for store JSON-bodies før de parses. Dette er billig vern mot
 * minneutmattelse: uten en grense kan en klient sende mange megabyte til
 * hvert endepunkt.
 *
 * Opplasting av bilder går til /api/media og har sin egen grense (5 MB),
 * fordi den bruker multipart.
 */
export function jsonBodyLimit(
	maxBytes = DEFAULT_MAX_BYTES
): MiddlewareHandler<AppEnv> {
	return bodyLimit({
		maxSize: maxBytes,
		onError: (c) =>
			c.json(
				{
					error: {
						code: "PAYLOAD_TOO_LARGE",
						message: "Forespørselen er for stor.",
					},
				},
				413
			),
	});
}

/**
 * tRPC-mutasjoner må komme som JSON. Nettleseren kan ikke sende
 * `application/json` på tvers av domener uten en CORS-forhåndssjekk, så
 * dette stenger «simple request»-varianten av CSRF.
 */
export function requireJsonContentType(): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		if (c.req.method === "GET" || c.req.method === "HEAD") {
			await next();
			return;
		}

		const contentType = c.req.header("content-type") ?? "";
		if (!contentType.toLowerCase().startsWith("application/json")) {
			return c.json(
				{
					error: {
						code: "UNSUPPORTED_MEDIA_TYPE",
						message: "Forventet application/json.",
					},
				},
				415
			);
		}

		await next();
	};
}
