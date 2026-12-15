export type OfferingCategory = "Hjelp" | "Læring" | "Fellesskap" | "Lokaler";

export interface Offering {
	category: OfferingCategory;
	cta: {
		label: string;
		to: "/kontakt" | "/events" | "/tjenester";
	};
	description: string;
	featured?: boolean;
	id: string;
	includes: readonly string[];
	name: string;
	price: string;
	priceNote: string;
	tagline: string;
}

export const PRICING_YEAR = "2027";

export const PRICING_DISCLAIMER =
	"Veiledende priser for 2027. Endelig pris avtales før oppstart.";

export const OFFERINGS: readonly Offering[] = [
	{
		id: "starthjelpen",
		name: "Starthjelpen",
		tagline: "En god start, uten å gjøre alt selv.",
		description:
			"For deg som trenger retning, ord og en enkel plan før du setter i gang. Vi kartlegger hvor du er, hva du vil og hva som faktisk må gjøres først.",
		category: "Hjelp",
		price: "Pris etter avtale",
		priceNote: "Fast pris avtales etter en kort kartlegging.",
		includes: [
			"Kartlegging av mål og behov",
			"Enkel markedsføringsplan",
			"Prioritering av neste steg",
		],
		cta: { label: "Start med en prat", to: "/kontakt" },
	},
	{
		id: "vip-dag",
		name: "VIP-dag",
		tagline: "Tre timer. To markedsførere. Full fokus på deg.",
		description:
			"En intensiv dag der vi rydder i budskapet, sosiale medier og innholdet ditt – og du går hjem med noe ferdig.",
		category: "Hjelp",
		price: "2 900,-",
		priceNote: "3 timer med to markedsførere. Veiledende pris 2027.",
		includes: ["VIP-markedsføring", "VIP-sosiale medier", "Mobilfoto og video"],
		cta: { label: "Book VIP-dag", to: "/kontakt" },
		featured: true,
	},
	{
		id: "vip-makker",
		name: "VIP-makker",
		tagline: "En makker tett på, over tid.",
		description:
			"For deg som vil ha løpende hjelp uten å ansette. Vi blir med på laget, tar ansvar for det som må gjøres og holder retningen.",
		category: "Hjelp",
		price: "Pris etter avtale",
		priceNote: "Løpende samarbeid, faktureres månedlig.",
		includes: ["Fast makker", "Plan og oppfølging", "Produksjon etter behov"],
		cta: { label: "Snakk om et samarbeid", to: "/kontakt" },
	},
	{
		id: "makkerklubben",
		name: "Makkerklubben",
		tagline: "Bedre sammen.",
		description:
			"Et faglig og sosialt fellesskap for deg som vil lære, dele og bli litt modigere i markedsføringen. Møt andre som bygger noe selv.",
		category: "Fellesskap",
		price: "Pris etter avtale",
		priceNote: "Medlemskap. Pris avhenger av nivå.",
		includes: [
			"Faglige samlinger",
			"Sparring med andre",
			"Tilgang til fellesskapet",
		],
		cta: { label: "Meld interesse", to: "/kontakt" },
	},
	{
		id: "makkerbasen",
		name: "Makkerbasen",
		tagline: "Din arbeidsplass og ditt fellesskap.",
		description:
			"Et sted å jobbe, møte folk og komme seg ut av hjemmekontoret. Du kan bruke lokalene uten å kjøpe markedsføringstjenester.",
		category: "Lokaler",
		price: "Pris etter avtale",
		priceNote: "Dagpass eller fast plass.",
		includes: [
			"Arbeidsplass i Sandefjord",
			"Møter og fellesskap",
			"Nærhet til fagmiljøet",
		],
		cta: { label: "Book visning", to: "/kontakt" },
	},
	{
		id: "makkeriet",
		name: "Makkeriet",
		tagline: "Rom for møter, workshops og ideer.",
		description:
			"Vårt møte- og workshoprom i Hinderveien 5B. Passer for styrerom, kundemøter, workshoper og mindre arrangementer.",
		category: "Lokaler",
		price: "Pris etter avtale",
		priceNote: "Halv dag eller hel dag.",
		includes: ["Møterom", "Workshoprom", "Enkel tilgang og parkering"],
		cta: { label: "Book lokalet", to: "/kontakt" },
	},
];

export interface ActivityPrice {
	cta: {
		label: string;
		to: "/kontakt" | "/events" | "/tjenester";
	};
	description: string;
	id: string;
	name: string;
	price: string;
	priceNote: string;
}

export const ACTIVITY_PRICES: readonly ActivityPrice[] = [
	{
		id: "fotopakker",
		name: "Fotopakker",
		description: "Profil-, produkt- og bedriftsbilder som viser hvem du er.",
		price: "Fra 990,-",
		priceNote: "Pris avhenger av antall bilder og behov.",
		cta: { label: "Se fotopakker", to: "/kontakt" },
	},
	{
		id: "markedsforingsmandag",
		name: "Markedsføringsmandag",
		description:
			"Faglig påfyll, inspirasjon og tid til å jobbe med egen markedsføring – sammen med andre.",
		price: "Fra 390,-",
		priceNote: "Per samling. Se datoer i kalenderen.",
		cta: { label: "Meld deg på", to: "/events" },
	},
	{
		id: "innholdsdag",
		name: "Innholdsdag",
		description:
			"En hel dag der vi planlegger, fotograferer og lager innhold til flere uker framover.",
		price: "Pris etter avtale",
		priceNote: "Avtales ut fra antall kanaler og innholdsbehov.",
		cta: { label: "Book innholdsdag", to: "/kontakt" },
	},
	{
		id: "workshops",
		name: "Workshops",
		description:
			"Skreddersydde økter for team og nettverk – praktisk, konkret og med noe ferdig i hendene.",
		price: "Pris etter avtale",
		priceNote: "Avtales ut fra tema, varighet og antall deltakere.",
		cta: { label: "Bestill workshop", to: "/kontakt" },
	},
	{
		id: "digitale-kurs",
		name: "Digitale kurs",
		description:
			"Lær i ditt eget tempo, med verktøy og maler du kan bruke med en gang.",
		price: "Pris etter avtale",
		priceNote: "Pris per kurs eller samlet pakke.",
		cta: { label: "Se kurs", to: "/kontakt" },
	},
];

export interface WorkspacePlan {
	detail: string;
	id: string;
	name: string;
	price: string;
}

/**
 * Kontorplassene i Hinderveien 5B (Pindsle). Prisene er hentet fra den
 * eksisterende visdeg.no-siden, og bor her sammen med de andre prisene.
 */
export const WORKSPACE_FIXED: WorkspacePlan = {
	id: "fast-plass",
	name: "Fast plass",
	detail: "Din egen faste arbeidsplass, tilgjengelig når du selv vil.",
	price: "1 500 kr/mnd",
};

export const WORKSPACE_FLEXIBLE: readonly WorkspacePlan[] = [
	{
		id: "fleks-1",
		name: "Fleks 1",
		detail: "Inntil 1 dag i uka",
		price: "400 kr/mnd",
	},
	{
		id: "fleks-2",
		name: "Fleks 2",
		detail: "Inntil 2 dager i uka",
		price: "750 kr/mnd",
	},
	{
		id: "fleks-3",
		name: "Fleks 3",
		detail: "Inntil 3 dager i uka",
		price: "1 050 kr/mnd",
	},
	{
		id: "fleks-4",
		name: "Fleks 4",
		detail: "Inntil 4 dager i uka",
		price: "1 300 kr/mnd",
	},
];

export const WORKSPACE_DROP_IN: WorkspacePlan = {
	id: "drop-in",
	name: "Drop-in",
	detail: "En enkelt arbeidsdag, når du bare trenger et sted å sitte.",
	price: "200 kr/dag",
};

export const WORKSPACE_NOTE =
	"Prisene er introduksjonspriser. Ta kontakt for informasjon om tilgjengelige plasser og leiebetingelser.";

export const WORKSPACE_DISCOUNT =
	"Alle med fast eller fleksibel kontorplass får 20 % rabatt på utvalgte større arrangementer hos VisDEG.";
