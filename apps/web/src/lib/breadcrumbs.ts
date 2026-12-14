import type { Crumb } from "./structured-data";

/**
 * Brødsmuler per side. Brukes både i rutenes `head()` (JSON-LD) og i
 * `<Breadcrumbs>` i komponenten, så de aldri kan gå ut av takt.
 */
export const BREADCRUMBS = {
	tjenester: [
		{ name: "Hjem", path: "/" },
		{ name: "Tjenester og priser", path: "/tjenester" },
	],
	metoden: [
		{ name: "Hjem", path: "/" },
		{ name: "Metoden", path: "/metoden" },
	],
	aktuelt: [
		{ name: "Hjem", path: "/" },
		{ name: "Aktuelt", path: "/aktuelt" },
	],
	events: [
		{ name: "Hjem", path: "/" },
		{ name: "Kalender", path: "/events" },
	],
	omOss: [
		{ name: "Hjem", path: "/" },
		{ name: "Om oss", path: "/om-oss" },
	],
	kontakt: [
		{ name: "Hjem", path: "/" },
		{ name: "Kontakt", path: "/kontakt" },
	],
	personvern: [
		{ name: "Hjem", path: "/" },
		{ name: "Personvern", path: "/personvern" },
	],
	delHistorie: [
		{ name: "Hjem", path: "/" },
		{ name: "Del din historie", path: "/del-din-historie" },
	],
	cookies: [
		{ name: "Hjem", path: "/" },
		{ name: "Cookies", path: "/cookies" },
	],
} as const satisfies Record<string, readonly Crumb[]>;
