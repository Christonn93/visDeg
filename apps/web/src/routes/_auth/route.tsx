import { createFileRoute, Outlet, redirect } from "@tanstack/react-router";

import { authClient } from "@/lib/auth-client";

/**
 * Auth-innholdsområde. Sjekker bare om du er innlogget – betaling og
 * abonnement hører til /betaling, slik at admin ikke er avhengig av Polar.
 */
export const Route = createFileRoute("/_auth")({
	ssr: false,
	component: AuthLayout,
	beforeLoad: async () => {
		const session = await authClient.getSession();
		if (!session.data) {
			throw redirect({ to: "/login" });
		}
		return { session };
	},
});

function AuthLayout() {
	return <Outlet />;
}
