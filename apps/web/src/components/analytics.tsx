import { useEffect } from "react";

import { ANALYTICS_ENABLED, analyticsScript } from "@/lib/tracking";

/**
 * Laster cookieless analyse (Cloudflare / Plausible / Umami) når den er
 * konfigurert. Skriptet lastes aldri hvis leverandøren er «none», og det
 * lagrer ingenting på brukerens enhet.
 */
export function Analytics() {
	useEffect(() => {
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
	}, []);

	return null;
}
