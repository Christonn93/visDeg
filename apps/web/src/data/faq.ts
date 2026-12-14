import type { FaqItem } from "@/lib/structured-data";

/**
 * Korte, direkte svar på spørsmål folk faktisk stiller – og som AI-svar
 * plukker opp. Hold svarene under ~50 ord og gjenta konkrete tall.
 */
export const SERVICE_FAQ: readonly FaqItem[] = [
	{
		question: "Hva koster det?",
		answer:
			"VIP-dag koster 2 900,–, fotopakker starter på 990,– og markedsføringsmandag på 390,–. Starthjelpen, VIP-makker, Makkerklubben og lokaler prises etter en kort kartlegging. Du får alltid pris og neste steg skriftlig før vi starter.",
	},
	{
		question: "Kan jeg bruke lokalene uten å kjøpe markedsføringstjenester?",
		answer:
			"Ja. Makkerbasen og Makkeriet i Hinderveien 5B i Sandefjord kan bookes separat, enten du trenger arbeidsplass, møterom eller lokale for en workshop.",
	},
	{
		question: "Hvor holder VisDEG til?",
		answer:
			"Vi holder til i Hinderveien 5B i Sandefjord, og jobber både fysisk og digitalt. Du trenger ikke bo i Sandefjord for å jobbe med oss.",
	},
	{
		question: "Hva skjer etter at jeg tar kontakt?",
		answer:
			"Vi tar en kort prat for å forstå hva du trenger, gir en anbefaling og sender et konkret forslag med pris og neste steg. Du bestemmer selv om du vil gå videre.",
	},
	{
		question: "Må jeg binde meg til et løpende samarbeid?",
		answer:
			"Nei. Du kan starte med Starthjelpen eller en enkelt VIP-dag. Løpende hjelp er et tilbud, ikke et krav.",
	},
	{
		question: "Passer dette for en liten bedrift uten markedsføringsavdeling?",
		answer:
			"Det er nettopp der vi passer. Vi lager planer og maler som er små nok til å gjennomføres av én person ved siden av vanlig drift.",
	},
];
