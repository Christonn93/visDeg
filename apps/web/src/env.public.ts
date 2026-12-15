// Alchemy validates deployment inputs with Varlock; Workers use native env bindings.
import type { PublicCoercedEnvSchema } from "./env";

const serverUrl = import.meta.env.VITE_SERVER_URL;
if (!serverUrl) {
	throw new Error("VITE_SERVER_URL mangler i miljøet");
}

export const ENV = {
	VITE_SERVER_URL: serverUrl,
	VITE_ANALYTICS_PROVIDER: import.meta.env.VITE_ANALYTICS_PROVIDER ?? "none",
	VITE_ANALYTICS_TOKEN: import.meta.env.VITE_ANALYTICS_TOKEN ?? "",
	VITE_ANALYTICS_DOMAIN: import.meta.env.VITE_ANALYTICS_DOMAIN ?? "visdeg.no",
	VITE_GA_MEASUREMENT_ID: import.meta.env.VITE_GA_MEASUREMENT_ID ?? "",
} satisfies Pick<
	PublicCoercedEnvSchema,
	| "VITE_SERVER_URL"
	| "VITE_ANALYTICS_PROVIDER"
	| "VITE_ANALYTICS_TOKEN"
	| "VITE_ANALYTICS_DOMAIN"
	| "VITE_GA_MEASUREMENT_ID"
>;
