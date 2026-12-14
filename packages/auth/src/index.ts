import { drizzleAdapter } from "@better-auth/drizzle-adapter/relations-v2";
import { checkout, polar, portal } from "@polar-sh/better-auth";
import type { Database } from "@visDeg/db";
import { account, session, user, verification } from "@visDeg/db/schema/auth";
import { betterAuth } from "better-auth";

import { createPolarClient } from "./lib/payments";

export interface AuthConfig {
	BETTER_AUTH_SECRET: string;
	BETTER_AUTH_URL: string;
	CORS_ORIGIN: string;
	POLAR_ACCESS_TOKEN: string;
	POLAR_SUCCESS_URL: string;
}

/**
 * `CORS_ORIGIN` er kommaseparert og kan inneholde jokertegn. Better Auth
 * forstår både eksakte origins og mønstre som `https://visdeg-web-*.workers.dev`.
 */
function parseTrustedOrigins(value: string): string[] {
	return value
		.split(",")
		.map((origin) => origin.trim())
		.filter(Boolean);
}

export function createAuth(
	env: AuthConfig,
	database: Database,
	desktopOrigins: readonly string[] = []
) {
	return betterAuth({
		database: drizzleAdapter(database, {
			provider: "sqlite",
			// Adapteren vil ha tabellene samlet i ett objekt.
			schema: { user, session, account, verification },
		}),
		trustedOrigins: [
			...parseTrustedOrigins(env.CORS_ORIGIN),
			...desktopOrigins,
		],
		emailAndPassword: { enabled: true },
		secret: env.BETTER_AUTH_SECRET,
		baseURL: env.BETTER_AUTH_URL,
		// Brute-force-vern på innlogging. Plataformen har i tillegg en
		// rate-limit-binding foran /api/auth/*; denne teller per rute.
		rateLimit: {
			enabled: true,
			window: 60,
			max: 60,
			customRules: {
				"/sign-in/email": { window: 60, max: 10 },
				"/sign-up/email": { window: 300, max: 5 },
				"/request-password-reset": { window: 300, max: 5 },
				"/reset-password": { window: 300, max: 5 },
			},
		},
		advanced: {
			// Cloudflare fjerner klientens egen verdi, så denne kan ikke forfalskes.
			// Må ligge under `ipAddress`, ellers faller rate limiting tilbake til
			// én delt bøtte for alle brukere.
			ipAddress: {
				ipAddressHeaders: ["cf-connecting-ip", "x-forwarded-for"],
				disableIpTracking: false,
			},
			defaultCookieAttributes: {
				sameSite: "none",
				secure: true,
				httpOnly: true,
			},
		},
		plugins: [
			polar({
				client: createPolarClient(env),
				createCustomerOnSignUp: true,
				use: [
					checkout({
						products: [{ productId: "your-product-id", slug: "pro" }],
						successUrl: env.POLAR_SUCCESS_URL,
						authenticatedUsersOnly: true,
					}),
					portal(),
				],
			}),
		],
	});
}

export type Session = ReturnType<typeof createAuth>["$Infer"]["Session"];
