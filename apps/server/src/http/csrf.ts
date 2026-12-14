import type { MiddlewareHandler } from "hono";

import { isAllowedOrigin } from "../origins";
import type { AppEnv } from "./request-id";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

export interface StateChangingRequest {
	allowedPatterns: readonly string[];
	method: string;
	origin: string | undefined;
}

/**
 * CSRF-vern for cookies som sendes på tvers av domener (`sameSite: none`).
 *
 * Regelen er enkel og standard: en endrende forespørsel som *oppgir* en
 * Origin må komme fra en origin vi kjenner. Nettleseren setter alltid Origin
 * på tvers av domener, også for «simple requests» som et skjult skjema.
 *
 * Forespørsler uten Origin (curl, server-til-server, SSR) slipper gjennom –
 * de kan ikke utnyttes av en ondsinnet nettside.
 */
export function isAllowedStateChangingRequest({
	method,
	origin,
	allowedPatterns,
}: StateChangingRequest): boolean {
	if (SAFE_METHODS.has(method.toUpperCase())) {
		return true;
	}
	if (!origin) {
		return true;
	}
	return isAllowedOrigin(origin, allowedPatterns);
}

export function csrfGuard(
	allowedPatterns: readonly string[]
): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		const allowed = isAllowedStateChangingRequest({
			method: c.req.method,
			origin: c.req.header("origin"),
			allowedPatterns,
		});

		if (!allowed) {
			console.warn(
				JSON.stringify({
					level: "warn",
					msg: "csrf_blocked",
					requestId: c.get("requestId"),
					method: c.req.method,
					path: new URL(c.req.url).pathname,
					origin: c.req.header("origin"),
				})
			);
			return c.json(
				{
					error: {
						code: "FORBIDDEN_ORIGIN",
						message: "Forespørselen kommer fra et ukjent opphav.",
					},
				},
				403
			);
		}

		await next();
	};
}
