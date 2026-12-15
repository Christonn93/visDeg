import { stripTrailingSlash } from "@visDeg/api/text/url";
export interface RedirectRule {
	/** Gammel sti, med eller uten trailing slash. */
	from: string;
	hash?: string;
	to: string;
}

/**
 * Permanente omdirigeringer fra den gamle WordPress-siden (www.visdeg.no).
 * Listen er hentet fra den gamle sitemapen, så ingen indekserte URL-er skal gi 404.
 *
 * Legg til nye rader her når du finner flere gamle URL-er (Search Console →
 * Sider → «Ikke funnet (404)» er den beste kilden etter lansering).
 */
export const REDIRECTS: readonly RedirectRule[] = [
	// Forsider og varianter
	{ from: "/home/", to: "/" },
	{ from: "/home-2/", to: "/" },
	{ from: "/home-2-2/", to: "/" },
	{ from: "/ny-home-2026/", to: "/" },

	// Tjenester og priser
	{ from: "/services-2/", to: "/tjenester" },
	{ from: "/priser/", to: "/tjenester" },
	{ from: "/ny-priser-2026/", to: "/tjenester" },
	{ from: "/tjenester-og-priser-november-2026/", to: "/tjenester" },
	{ from: "/kampanjetilbud-akkurat-na/", to: "/tjenester" },

	// Enkelttjenester
	{ from: "/foto/", to: "/tjenester", hash: "priser" },
	{ from: "/grunderfoto/", to: "/tjenester", hash: "priser" },
	{ from: "/prisliste-foto/", to: "/tjenester", hash: "priser" },
	{ from: "/sparring-radgivning/", to: "/tjenester", hash: "priser" },
	{ from: "/prisliste-radgivning/", to: "/tjenester", hash: "priser" },
	{ from: "/markedsforing/", to: "/tjenester", hash: "priser" },
	{ from: "/innholdsproduksjon/", to: "/tjenester" },
	{ from: "/workshops/", to: "/tjenester" },
	{ from: "/kurs/", to: "/tjenester" },

	// Metoden er en del av Om oss
	{ from: "/visdeg-metoden/", to: "/om-oss", hash: "metoden" },
	{ from: "/metoden", to: "/om-oss", hash: "metoden" },
	{ from: "/metoden/", to: "/om-oss", hash: "metoden" },

	// Om oss
	{ from: "/about-2/", to: "/om-oss" },
	{ from: "/ny-om-oss-2026/", to: "/om-oss" },

	// Lokaler og aktiviteter
	{ from: "/lokalene/", to: "/lokalene" },
	{ from: "/aktiviteter/", to: "/events" },

	// Kontakt
	{ from: "/contact-2/", to: "/kontakt" },
	{ from: "/melding/", to: "/kontakt" },
	{ from: "/melding-2/", to: "/kontakt" },
	{ from: "/kontakt/", to: "/kontakt" },

	// Personvern
	{ from: "/personvern/", to: "/personvern" },

	// Gammel landingsside for betaling
	{ from: "/success", to: "/betaling/suksess" },

	// Lead-magnet uten ny ekvivalent
	{ from: "/gratis-tips/", to: "/" },

	// Elementor-maler som aldri var innhold
	{ from: "/elementor-4457/", to: "/" },
	{ from: "/elementor-4463/", to: "/" },
	{ from: "/elementor-4469/", to: "/" },
];

export function normalizePath(pathname: string): string {
	const withoutQuery = pathname.split("?")[0] ?? "";
	const withoutHash = withoutQuery.split("#")[0] ?? "";
	const lowered = withoutHash.toLowerCase();
	if (lowered === "" || lowered === "/") {
		return "/";
	}
	return stripTrailingSlash(lowered);
}

const redirectIndex = new Map(
	REDIRECTS.map((rule) => [normalizePath(rule.from), rule])
);

export function findRedirect(pathname: string): RedirectRule | undefined {
	return redirectIndex.get(normalizePath(pathname));
}
