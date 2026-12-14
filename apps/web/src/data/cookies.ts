export type CookieCategory = "nødvendig" | "statistikk" | "markedsføring";

export interface CookieEntry {
	category: CookieCategory;
	duration: string;
	/** Navn på cookie eller nøkkel. */
	name: string;
	/** first = satt av oss, third = satt av underleverandør. */
	party: "first" | "third";
	provider: string;
	purpose: string;
}

/**
 * Alt nettstedet lagrer, med formål og varighet. Tabellen på /cookies og
 * dokumentasjonen leser fra denne lista, så de kan ikke gå ut av takt.
 *
 * Ved nye tjenester: legg til en rad her, øk CONSENT_VERSION i lib/consent.ts,
 * og sørg for at tjenesten er avslått som standard.
 */
export const COOKIE_REGISTRY: readonly CookieEntry[] = [
	{
		name: "__cf_bm",
		provider: "Cloudflare",
		purpose:
			"Bot-håndtering. Skiller mennesker fra automatisert trafikk for å beskytte nettstedet.",
		duration: "30 minutter",
		category: "nødvendig",
		party: "third",
	},
	{
		name: "__Secure-better-auth.session_token",
		provider: "VisDEG",
		purpose:
			"Innloggingsøkt for redaktører som administrerer arrangementer. Settes bare når du logger inn på /login.",
		duration: "7 døgn",
		category: "nødvendig",
		party: "first",
	},
	{
		name: "Betaling (polar.sh)",
		provider: "Polar",
		purpose:
			"Gjennomfører kjøp og administrerer abonnement. Sett bare når du starter en betaling, og bare på polar.sh – ikke på visdeg.no.",
		duration: "Styres av Polar",
		category: "nødvendig",
		party: "third",
	},
	{
		name: "visdeg-consent",
		provider: "VisDEG",
		purpose:
			"Lagrer valgene dine for informasjonskapsler (versjon, tidspunkt og valg), slik at du ikke blir spurt på nytt.",
		duration: "Til du sletter den",
		category: "nødvendig",
		party: "first",
	},
] as const;

export const COOKIE_HEADERS = [
	"Navn",
	"Leverandør",
	"Formål",
	"Varighet",
	"Kategori",
] as const;

export function cookiesByCategory(category: CookieCategory): CookieEntry[] {
	return COOKIE_REGISTRY.filter((entry) => entry.category === category);
}
