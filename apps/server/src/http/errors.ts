import { TRPCError } from "@trpc/server";
import type { ErrorHandler, NotFoundHandler } from "hono";
import { HTTPException } from "hono/http-exception";
import type { ContentfulStatusCode } from "hono/utils/http-status";

import type { AppEnv } from "./request-id";

type TrpcCode = TRPCError["code"];

const TRPC_STATUS: Partial<Record<TrpcCode, ContentfulStatusCode>> = {
	UNAUTHORIZED: 401,
	FORBIDDEN: 403,
	NOT_FOUND: 404,
	TOO_MANY_REQUESTS: 429,
};

function trpcStatus(code: TrpcCode): ContentfulStatusCode {
	return TRPC_STATUS[code] ?? 400;
}

function isApiPath(path: string): boolean {
	return path.startsWith("/api/") || path.startsWith("/trpc");
}

/**
 * Siste skanse. Logger hele feilen med request-id, men returnerer aldri
 * stack traces, SQL eller leverandørfeil til klienten – det er gratis
 * informasjon for en angriper.
 */
export const errorHandler: ErrorHandler<AppEnv> = (error, c) => {
	const requestId = c.get("requestId");
	const path = new URL(c.req.url).pathname;

	if (error instanceof HTTPException) {
		// Bevisste feil (401, 404, 413 …) har en trygg melding.
		return c.json(
			{ error: { code: "HTTP_ERROR", message: error.message, requestId } },
			error.status
		);
	}

	if (error instanceof TRPCError) {
		return c.json(
			{ error: { code: error.code, message: error.message, requestId } },
			trpcStatus(error.code)
		);
	}

	const isError = error instanceof Error;

	console.error(
		JSON.stringify({
			level: "error",
			msg: "unhandled_error",
			requestId,
			path,
			name: isError ? error.name : "Unknown",
			message: isError ? error.message : String(error),
			stack: isError ? error.stack : undefined,
		})
	);

	return c.json(
		{
			error: {
				code: "INTERNAL_SERVER_ERROR",
				message: "Noe gikk galt på serveren.",
				requestId,
			},
		},
		500
	);
};

/**
 * 404 i JSON for API-et, ren tekst ellers. Ingen oppramsing av hvilke
 * stier som finnes.
 */
export const notFoundHandler: NotFoundHandler<AppEnv> = (c) => {
	const path = new URL(c.req.url).pathname;
	if (isApiPath(path)) {
		return c.json(
			{
				error: {
					code: "NOT_FOUND",
					message: "Fant ikke endepunktet.",
					requestId: c.get("requestId"),
				},
			},
			404
		);
	}
	return c.text("Fant ikke siden", 404);
};
