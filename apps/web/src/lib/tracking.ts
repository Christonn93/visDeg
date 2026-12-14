import { ENV } from "@/env.public";

export type AnalyticsProvider = "none" | "cloudflare" | "plausible" | "umami";

/**
 * Alle leverandørene under er cookieless: de setter ingen informasjonskapsler
 * og lagrer ingenting på brukerens enhet. Da gjelder ikke samtykkekravet i
 * ekomloven § 3-15, og vi slipper banner.
 *
 * Legger dere til Google Analytics, Meta-piksel eller lignende, må
 * `TRACKING_REQUIRES_CONSENT` settes til true og banneret slås på.
 */
export const ANALYTICS: {
	provider: AnalyticsProvider;
	token: string;
	domain: string;
} = {
	provider: (ENV.VITE_ANALYTICS_PROVIDER ?? "none") as AnalyticsProvider,
	token: ENV.VITE_ANALYTICS_TOKEN ?? "",
	domain: ENV.VITE_ANALYTICS_DOMAIN ?? "visdeg.no",
};

export const ANALYTICS_ENABLED =
	ANALYTICS.provider !== "none" && ANALYTICS.token.length > 0;

/** Cookieless analyse er ikke samtykkepliktig. */
export const TRACKING_REQUIRES_CONSENT = false;

/** Brukes av banneret: vises bare når noe faktisk krever samtykke. */
export const CONSENT_REQUIRED = TRACKING_REQUIRES_CONSENT;

export function analyticsScript(): {
	src: string;
	attributes: Record<string, string>;
} | null {
	if (!ANALYTICS_ENABLED) {
		return null;
	}

	switch (ANALYTICS.provider) {
		case "cloudflare":
			return {
				src: "https://static.cloudflareinsights.com/beacon.min.js",
				attributes: {
					"data-cf-beacon": JSON.stringify({ token: ANALYTICS.token }),
				},
			};
		case "plausible":
			return {
				src: "https://plausible.io/js/script.js",
				attributes: { "data-domain": ANALYTICS.domain, defer: "true" },
			};
		case "umami":
			return {
				src: "https://cloud.umami.is/script.js",
				attributes: { "data-website-id": ANALYTICS.token, defer: "true" },
			};
		default:
			return null;
	}
}
