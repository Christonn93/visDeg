import { initTRPC, TRPCError } from "@trpc/server";

import type { Context } from "./context";

export const t = initTRPC.context<Context>().create();

export const { router, procedure: publicProcedure } = t;

export const protectedProcedure = t.procedure.use(({ ctx, next }) => {
	const { session } = ctx;
	if (!session) {
		throw new TRPCError({
			code: "UNAUTHORIZED",
			message: "Authentication required",
			cause: "No session",
		});
	}
	return next({
		ctx: {
			...ctx,
			session,
		},
	});
});

/**
 * Admin-guard for redaksjonelle flater som arrangementer.
 * Sjekken ligger her, slik at den kan byttes til rollebasert tilgang
 * (Better Auth admin-plugin) uten å endre ruteren.
 */
export const adminProcedure = protectedProcedure.use(({ ctx, next }) => {
	if (!ctx.isAdmin) {
		// Uten denne loggen er en 403 nesten umulig å feilsøke: man ser bare at
		// man er innlogget, ikke hvilken adresse serveren faktisk sammenlignet.
		console.warn(
			`Avviste admin-kall: ${ctx.session.user.email} er ikke i ADMIN_EMAILS`
		);
		throw new TRPCError({
			code: "FORBIDDEN",
			message:
				"Krever administratortilgang. E-postadressen din må stå i ADMIN_EMAILS på serveren.",
			cause: "Not in ADMIN_EMAILS",
		});
	}
	return next({ ctx });
});
