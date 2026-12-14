import { redirect } from "@tanstack/react-router";

import { authClient } from "@/lib/auth-client";

/**
 * Klient-side portvakt. Den faktiske tilgangskontrollen ligger i
 * `adminProcedure` på serveren (ADMIN_EMAILS). Denne hindrer bare at
 * innloggede uten tilgang får et tomt skjema å fylle ut.
 */
export async function requireAdminSession() {
	const session = await authClient.getSession();
	if (!session.data) {
		throw redirect({ to: "/login" });
	}
	return { session };
}
