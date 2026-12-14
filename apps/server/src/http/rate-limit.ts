import type { Context, MiddlewareHandler } from "hono";

import type { AppEnv } from "./request-id";

/** Cloudflares rate-limit-binding har denne formen. */
export interface RateLimitBinding {
	limit: (options: { key: string }) => Promise<{ success: boolean }>;
}

export interface RateLimitOptions {
	binding: RateLimitBinding | undefined;
	/** Skiller tellingen for ulike endepunkter, f.eks. "auth" og "upload". */
	keyPrefix: string;
	message: string;
	/** Brukes i logger og i feilmeldingen. */
	name: string;
	/** Sekunder til klienten kan prøve igjen. */
	retryAfter: number;
}

/**
 * Klient-IP. Cloudflare setter `cf-connecting-ip` og fjerner det klienten
 * selv har sendt, så den kan ikke forfalskes utenfra.
 */
export function clientIp(c: Context<AppEnv>): string {
	return (
		c.req.header("cf-connecting-ip") ??
		c.req.header("x-forwarded-for")?.split(",")[0]?.trim() ??
		"unknown"
	);
}

/** Nøkkelen må være kort og forutsigbar; Cloudflare takler maks 256 tegn. */
export function rateLimitKey(prefix: string, ip: string): string {
	return `${prefix}:${ip}`.slice(0, 200);
}

/**
 * Rate limiting med Cloudflares egen binding: tellerne håndheves av
 * plattformen, deles mellom isolates i samme colo og krever ingen database
 * eller opprydding.
 *
 * Merk: tellingen er per colo, ikke global. For et norsk nettsted med
 * hovedsakelig norsk trafikk er det tilstrekkelig, og det er den metoden
 * Cloudflare anbefaler. Kombiner med WAF-regler for grovere vern.
 */
export function rateLimit({
	binding,
	name,
	keyPrefix,
	retryAfter,
	message,
}: RateLimitOptions): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		// Uten binding (f.eks. en eldre deploy) slipper vi trafikken gjennom
		// heller enn å ta ned nettstedet – men vi sier fra i loggen.
		if (!binding) {
			console.warn(
				JSON.stringify({
					level: "warn",
					msg: "rate_limit_binding_missing",
					name,
					requestId: c.get("requestId"),
				})
			);
			await next();
			return;
		}

		const key = rateLimitKey(keyPrefix, clientIp(c));
		const { success } = await binding.limit({ key });

		if (!success) {
			console.warn(
				JSON.stringify({
					level: "warn",
					msg: "rate_limited",
					name,
					requestId: c.get("requestId"),
					path: new URL(c.req.url).pathname,
					ip: clientIp(c),
				})
			);
			return c.json(
				{
					error: {
						code: "TOO_MANY_REQUESTS",
						message,
						requestId: c.get("requestId"),
					},
				},
				429,
				{ "retry-after": String(retryAfter) }
			);
		}

		await next();
	};
}
