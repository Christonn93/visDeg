import { ENV } from "@/env.public";

export type AnalyticsProvider = "none" | "cloudflare" | "plausible" | "umami";

/**
 * Cookieless analyse (Cloudflare, Plausible, Umami) lagrer ingenting på
 * brukerens enhet, og er derfor ikke samtykkepliktig etter ekomloven § 3-15.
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

/**
 * Google Analytics 4 setter informasjonskapsler, og krever derfor samtykke.
 * Er måle-ID-en tom, lastes ingenting og banneret vises ikke.
 */
export const GA_MEASUREMENT_ID = (ENV.VITE_GA_MEASUREMENT_ID ?? "").trim();
export const GA_ENABLED = GA_MEASUREMENT_ID.length > 0;

/**
 * Cookieless analyse er ikke samtykkepliktig, men Google Analytics er det.
 * Derfor avgjør GA-oppsettet om banneret skal vises.
 */
export const TRACKING_REQUIRES_CONSENT = GA_ENABLED;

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

/** Nettadressen til GA-skriptet, eller null når GA ikke er satt opp. */
export function googleAnalyticsScriptUrl(): string | null {
	if (!GA_ENABLED) {
		return null;
	}
	return `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(GA_MEASUREMENT_ID)}`;
}
