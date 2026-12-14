import type { MiddlewareHandler } from "hono";

import type { AppEnv } from "./request-id";

/**
 * Sikkerhetsheadere for API-et. API-et skal aldri kunne rammes inn, tolkes
 * som HTML eller lekke data via referer.
 *
 * `content-security-policy` med `default-src 'none'` er trygt her fordi
 * serveren bare returnerer JSON, XML, ICS og bilder – aldri HTML.
 */
const BASE_HEADERS: Record<string, string> = {
	"x-content-type-options": "nosniff",
	"x-frame-options": "DENY",
	"referrer-policy": "no-referrer",
	"cross-origin-opener-policy": "same-origin",
	"permissions-policy": "camera=(), microphone=(), geolocation=(), payment=()",
	"content-security-policy":
		"default-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'",
};

/** Responses som ikke skal mellomlagres, fordi de er bruker- eller sesjonsspesifikke. */
const NO_STORE_PREFIXES = ["/api/auth", "/trpc"];

export function securityHeaders(): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		await next();

		for (const [name, value] of Object.entries(BASE_HEADERS)) {
			c.res.headers.set(name, value);
		}

		// HSTS bare over https – ellers ville lokal utvikling over http blitt
		// tvunget til https av nettleseren etter første besøk.
		if (new URL(c.req.url).protocol === "https:") {
			c.res.headers.set(
				"strict-transport-security",
				"max-age=31536000; includeSubDomains"
			);
		}

		const path = new URL(c.req.url).pathname;
		if (NO_STORE_PREFIXES.some((prefix) => path.startsWith(prefix))) {
			c.res.headers.set("cache-control", "no-store");
		}
	};
}
