import { useEffect } from "react";

import { useConsent } from "@/hooks/use-consent";
import { readConsent } from "@/lib/consent";
import {
	ANALYTICS_ENABLED,
	analyticsScript,
	GA_ENABLED,
	GA_MEASUREMENT_ID,
	googleAnalyticsScriptUrl,
} from "@/lib/tracking";

/** GA-måle-ID uten "G-"-prefikset, slik cookienavnet er bygget. */
const GA_ID_PREFIX = /^G-/;

declare global {
	interface Window {
		dataLayer?: unknown[];
		gtag?: (...args: unknown[]) => void;
	}
}

function ensureDataLayer() {
	window.dataLayer ??= [];
	window.gtag ??= (...args: unknown[]) => {
		window.dataLayer?.push(args);
	};
}

/** Laster GA4 først når brukeren har samtykket til statistikk. */
function enableGoogleAnalytics() {
	const src = googleAnalyticsScriptUrl();
	if (!src || document.querySelector("script[data-visdeg-ga]")) {
		return;
	}

	ensureDataLayer();
	window.gtag?.("consent", "default", {
		ad_storage: "denied",
		ad_user_data: "denied",
		ad_personalization: "denied",
		analytics_storage: "denied",
	});
	window.gtag?.("js", new Date());

	const script = document.createElement("script");
	script.async = true;
	script.dataset.visdegGa = "true";
	script.src = src;
	document.head.appendChild(script);

	window.gtag?.("consent", "update", { analytics_storage: "granted" });
	window.gtag?.("config", GA_MEASUREMENT_ID, { anonymize_ip: true });
}

/** Stopper GA når samtykket trekkes tilbake. */
function disableGoogleAnalytics() {
	// Ingenting er lastet ennå – da er det heller ingenting å stoppe.
	if (!(GA_ENABLED && window.gtag)) {
		return;
	}

	window.gtag("consent", "update", { analytics_storage: "denied" });
	window.gtag("set", "ads_data_redaction", true);

	// CookieStore finnes i Chrome og nyere Safari. Der rydder vi GA-kapslene.
	// Uten den stopper GA lagringen, og kapslene løper ut av seg selv.
	const store = (
		window as unknown as {
			cookieStore?: { delete: (name: string) => Promise<void> };
		}
	).cookieStore;
	if (!store) {
		return;
	}

	for (const name of [
		"_ga",
		`_ga_${GA_MEASUREMENT_ID.replace(GA_ID_PREFIX, "")}`,
	]) {
		store.delete(name).catch(() => undefined);
	}
}

function loadCookielessAnalytics() {
	if (!ANALYTICS_ENABLED) {
		return;
	}
	const script = analyticsScript();
	if (!script) {
		return;
	}
	if (document.querySelector(`script[src="${script.src}"]`)) {
		return;
	}

	const element = document.createElement("script");
	element.src = script.src;
	element.defer = true;
	element.async = true;
	for (const [name, value] of Object.entries(script.attributes)) {
		element.setAttribute(name, value);
	}
	document.head.appendChild(element);
}

/**
 * Cookieless analyse lastes med en gang. Google Analytics lastes bare når
 * statistikk-samtykket er gitt, og stoppes hvis det trekkes tilbake.
 */
export function Analytics() {
	const consent = useConsent();
	const analyticsAllowed = consent?.choices.analytics === true;

	useEffect(() => {
		loadCookielessAnalytics();
	}, []);

	useEffect(() => {
		if (!GA_ENABLED) {
			return;
		}
		// Første render på serveren har ikke samtykke – les lagret verdi.
		const allowed = readConsent()?.choices.analytics === true;
		if (allowed) {
			enableGoogleAnalytics();
		}
	}, []);

	useEffect(() => {
		if (!GA_ENABLED) {
			return;
		}
		if (analyticsAllowed) {
			enableGoogleAnalytics();
			return;
		}
		disableGoogleAnalytics();
	}, [analyticsAllowed]);

	return null;
}
