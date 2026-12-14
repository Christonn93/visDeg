import type { Database } from "@visDeg/db";
import { post, story } from "@visDeg/db/schema/content";
import { event } from "@visDeg/db/schema/event";
import { ne } from "drizzle-orm";

const SEED_POSTS = [
	{
		slug: "fem-ting-du-kan-gjore-i-markedsforingen-i-dag",
		title: "Fem ting du kan gjøre i markedsføringen i dag",
		excerpt: "Små grep som gir synlig effekt uten å bruke hele dagen.",
		category: "tips",
		body: `## Start med det du allerede har

Du trenger ikke nytt kamera. Bruk telefonen og lyset fra vinduet.

- Oppdater profilbildet
- Skriv én tydelig setning om hva du hjelper med
- Legg ut ett bilde fra hverdagen
- Be en kunde om en kort uttalelse
- Svar på de tre siste meldingene du har fått

> Det ekte er ofte det beste.

**Vil du ha hjelp til å komme i gang?** [Ta kontakt](/kontakt).`,
	},
	{
		slug: "slik-bruker-vi-en-markedsforingsmandag",
		title: "Slik bruker vi en markedsføringsmandag",
		excerpt:
			"Faglig påfyll først, så tre timer med eget arbeid. Det er hele oppskriften.",
		category: "aktuelt",
		body: `Vi starter med tjue minutter faglig påfyll, men det meste av dagen jobber du.

## Dagen ser slik ut

1. Kort gjennomgang av dagens tema
2. Du setter deg et konkret mål
3. Tre timer med arbeid, med oss tilgjengelig
4. Vi avslutter med å dele det vi fikk gjort

Ta med laptop og det du jobber med. [Se neste dato](/events).`,
	},
	{
		slug: "hvorfor-vi-ikke-tror-pa-store-kampanjer",
		title: "Hvorfor vi ikke tror på store kampanjer",
		excerpt:
			"Små, jevnlige handlinger slår én stor lansering for de fleste små bedrifter.",
		category: "tips",
		body: `En kampanje er lett å utsette. En vane er lettere å gjennomføre.

## Tre ting som faktisk virker

- Svar raskt når noen tar kontakt
- Vis fram arbeidet ditt jevnlig
- Ha én tydelig beskjed, ikke fem

Vi hjelper deg å finne rytmen som passer din hverdag.`,
	},
] as const;

const SEED_EVENTS = [
	{
		title: "Markedsføringsmandag",
		category: "markedsforingsmandag",
		format: "fysisk",
		description:
			"Faglig påfyll, inspirasjon og tid til å jobbe med egen markedsføring – sammen med andre. Ta med laptop og godt humør!",
		start: "2027-01-25T09:00:00+01:00",
		end: "2027-01-25T14:00:00+01:00",
		price: "Fra 390,-",
		registrationUrl: "https://start.visdeg.no/",
	},
	{
		title: "Innholdsdag",
		category: "innholdsdag",
		format: "digitalt",
		description:
			"En hel dag der vi planlegger, fotograferer og lager innhold til flere uker framover.",
		start: "2027-02-03T10:00:00+01:00",
		end: "2027-02-03T15:00:00+01:00",
		price: "1 490,-",
		registrationUrl: null,
	},
	{
		title: "Workshop: Budskap som treffer",
		category: "workshop",
		format: "fysisk",
		description:
			"Skreddersydd økt for team og nettverk – praktisk og konkret. Vi finner ordene som faktisk selger.",
		start: "2027-02-12T12:00:00+01:00",
		end: "2027-02-12T16:00:00+01:00",
		price: null,
		registrationUrl: null,
	},
	{
		title: "Makkerlunsj",
		category: "makkerlunsj",
		format: "fysisk",
		description:
			"En hyggelig lunsj med faglig og sosialt påfyll for gründere og småbedrifter.",
		start: "2027-02-26T11:30:00+01:00",
		end: "2027-02-26T13:00:00+01:00",
		price: "Gratis",
		registrationUrl: null,
	},
] as const;

const SEED_STORIES = [
	{
		name: "Caroline Wenche",
		company: "Finere hjem",
		quote:
			"Fikk god hjelp av VisDEG-jentene til min markedsføring. Nye ideer, masse inspirasjon og forslag til ulike fokusområder. Veldig glad jeg tok kontakt!",
	},
	{
		name: "Linda",
		company: "Visuell Vekst",
		quote:
			"Jeg har brukt VisDEG til å ta bedriftsbilder. De gjorde det lett og gøy, og bildene ble kjempefine! Jeg anbefaler VisDEG på det varmeste.",
	},
	{
		name: "Karianne B. Braathen",
		company: "Norges første Creatrix transformolog",
		quote:
			"Anja og Marit er dedikert og kom med gode innspill på hvordan min virksomhet best burde formulere seg. Jeg fikk gode tips og råd og vi vil jobbe sammen igjen.",
	},
] as const;

function slugify(value: string): string {
	return value
		.toLowerCase()
		.replaceAll("æ", "ae")
		.replaceAll("ø", "o")
		.replaceAll("å", "a")
		.normalize("NFD")
		.replace(/[\u0300-\u036F]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 80);
}

export interface SeedResult {
	events: number;
	posts: number;
	stories: number;
}

/**
 * Fyller tomme tabeller med eksempelinnhold. Rører aldri eksisterende rader,
 * og kan kjøres flere ganger. Kundeinnsendte historier teller ikke som
 * «opptatt» – de er utkast og skal ikke blokkere eksempelinnholdet.
 */
export async function seedContent(db: Database): Promise<SeedResult> {
	const created: SeedResult = { events: 0, posts: 0, stories: 0 };

	const existingPosts = await db.select({ id: post.id }).from(post).limit(1);
	if (existingPosts.length === 0) {
		const now = Date.now();
		await db.insert(post).values(
			SEED_POSTS.map((item, index) => ({
				id: crypto.randomUUID(),
				slug: item.slug,
				title: item.title,
				excerpt: item.excerpt,
				body: item.body,
				category: item.category,
				status: "published" as const,
				publishedAt: new Date(now - index * 4 * 86_400_000),
				authorName: "VisDEG",
			}))
		);
		created.posts = SEED_POSTS.length;
	}

	// Kundeinnsendte utkast skal ikke hindre at eksempelhistoriene legges inn.
	const existingStories = await db
		.select({ id: story.id })
		.from(story)
		.where(ne(story.source, "customer"))
		.limit(1);
	if (existingStories.length === 0) {
		await db.insert(story).values(
			SEED_STORIES.map((item, index) => ({
				id: crypto.randomUUID(),
				name: item.name,
				company: item.company,
				quote: item.quote,
				status: "published" as const,
				sortOrder: index,
				source: "admin",
			}))
		);
		created.stories = SEED_STORIES.length;
	}

	const existingEvents = await db.select({ id: event.id }).from(event).limit(1);
	if (existingEvents.length === 0) {
		await db.insert(event).values(
			SEED_EVENTS.map((item) => ({
				id: crypto.randomUUID(),
				slug: `${slugify(item.title)}-${item.start.slice(0, 10)}`,
				title: item.title,
				description: item.description,
				category: item.category,
				format: item.format,
				locationName: item.format === "digitalt" ? "Digitalt" : "Makkerbasen",
				locationAddress:
					item.format === "digitalt" ? "Zoom" : "Hinderveien 5B, Sandefjord",
				startAt: new Date(item.start),
				endAt: new Date(item.end),
				price: item.price,
				registrationUrl: item.registrationUrl,
				status: "published" as const,
				source: "local" as const,
			}))
		);
		created.events = SEED_EVENTS.length;
	}

	return created;
}
