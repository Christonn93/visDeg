import type { MiddlewareHandler } from "hono";

/** Hono-variabler serveren setter per forespørsel. */
export interface AppEnv {
	Variables: {
		requestId: string;
	};
}

export const REQUEST_ID_HEADER = "x-request-id";

/** Godtar bare id-er som ser ut som en uuid eller en kort token. */
const SAFE_REQUEST_ID = /^[A-Za-z0-9._-]{8,64}$/;

/**
 * Gir hver forespørsel en id som går igjen i logger, feilsvar og
 * `x-request-id`-headeren. Da kan en feilrapport fra nettleseren spores
 * tilbake til riktig logglinje.
 */
export function requestId(): MiddlewareHandler<AppEnv> {
	return async (c, next) => {
		const incoming = c.req.header(REQUEST_ID_HEADER);
		// Godta bare en id klienten selv har laget hvis den ser fornuftig ut –
		// ellers kunne hvem som helst fylt loggen med søppel.
		const id =
			incoming && SAFE_REQUEST_ID.test(incoming)
				? incoming
				: crypto.randomUUID();

		c.set("requestId", id);
		await next();
		c.header(REQUEST_ID_HEADER, id);
	};
}
