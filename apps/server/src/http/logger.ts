import type { MiddlewareHandler } from "hono";

import type { AppEnv } from "./request-id";

/** 5xx er feil, 4xx er advarsel, alt annet er informasjon. */
function logLevel(status: number): "error" | "warn" | "info" {
	if (status >= 500) {
		return "error";
	}
	if (status >= 400) {
		return "warn";
	}
	return "info";
}

/** Endepunkter som ikke skal fylle loggen. */
const SILENT_PATHS = new Set(["/api/health"]);

/** Query-strenger kan inneholde søkeord og tokens – de logges aldri. */
function pathOf(url: string): string {
	return new URL(url).pathname;
}

/**
 * Strukturert logg på én linje JSON, slik at Cloudflare og eksterne
 * loggverktøy kan filtrere på felt i stedet for å parse fritekst.
 *
 * Logger aldri body, cookies, query-strenger eller Authorization-header.
 * IP logges bare ved feil, der den er nødvendig for å se misbruk.
 */
export function requestLogger(): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		const started = Date.now();
		const { method, url } = c.req;
		const path = pathOf(url);

		await next();

		if (SILENT_PATHS.has(path)) {
			return;
		}

		const { status } = c.res;
		const level = logLevel(status);

		const entry: Record<string, unknown> = {
			level,
			msg: "request",
			requestId: c.get("requestId"),
			method,
			path,
			status,
			ms: Date.now() - started,
		};

		if (status >= 400) {
			entry.ip = c.req.header("cf-connecting-ip") ?? "unknown";
		}

		const line = JSON.stringify(entry);
		if (level === "error") {
			console.error(line);
		} else if (level === "warn") {
			console.warn(line);
		} else {
			console.log(line);
		}
	};
}
