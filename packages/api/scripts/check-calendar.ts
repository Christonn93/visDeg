/**
 * Regresjonssjekker for kalenderlogikken (ren funksjoner, ingen DB).
 * Kjøres med `bun run check:calendar`.
 */

import { mapGoogleEvent } from "../src/calendar/google";
import { buildIcs, googleCalendarUrl } from "../src/calendar/ics";
import { buildOccurrences, eventSlug } from "../src/calendar/recurrence";
import type { PublicEvent } from "../src/calendar/types";
import { filterEvents, onlyUpcoming } from "../src/calendar/types";

let failures = 0;
function check(name: string, actual: unknown, expected: unknown) {
	const a = JSON.stringify(actual);
	const e = JSON.stringify(expected);
	if (a === e) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(`FAIL ${name}\n  expected ${e}\n  actual   ${a}`);
	}
}

// --- recurrence ---
const start = new Date("2027-01-25T09:00:00+01:00");
const end = new Date("2027-01-25T14:00:00+01:00");
const weekly = buildOccurrences(start, end, { frequency: "weekly", count: 3 });
check("weekly count", weekly.length, 3);
check(
	"weekly step",
	weekly.map((o) => o.startAt.toISOString().slice(0, 10)),
	["2027-01-25", "2027-02-01", "2027-02-08"]
);
const [, , third] = weekly;
check(
	"weekly duration kept",
	third ? third.endAt.getTime() - third.startAt.getTime() : 0,
	5 * 3600 * 1000
);

const monthly = buildOccurrences(
	new Date("2027-01-31T10:00:00Z"),
	new Date("2027-01-31T11:00:00Z"),
	{
		frequency: "monthly",
		count: 3,
	}
);
check(
	"monthly clamps to short months",
	monthly.map((o) => o.startAt.toISOString().slice(0, 10)),
	["2027-01-31", "2027-02-28", "2027-03-31"]
);

// --- slug ---
check(
	"slug handles norwegian chars",
	eventSlug("Markedsføringsmandag på Makkeriet", start),
	"markedsforingsmandag-pa-makkeriet-2027-01-25"
);

// --- filtering ---
const events: PublicEvent[] = [
	{
		id: "1",
		slug: "a",
		title: "A",
		description: "",
		category: "kurs",
		format: "digitalt",
		locationName: null,
		locationAddress: null,
		startAt: "2027-01-01T09:00:00Z",
		endAt: "2027-01-01T10:00:00Z",
		allDay: false,
		timezone: "Europe/Oslo",
		price: null,
		priceNote: null,
		registrationUrl: null,
		capacity: null,
		status: "published",
		source: "local",
		seriesId: null,
		externalId: null,
		htmlLink: null,
	},
	{
		id: "2",
		slug: "b",
		title: "B",
		description: "",
		category: "workshop",
		format: "fysisk",
		locationName: null,
		locationAddress: null,
		startAt: "2027-02-01T09:00:00Z",
		endAt: "2027-02-01T10:00:00Z",
		allDay: false,
		timezone: "Europe/Oslo",
		price: null,
		priceNote: null,
		registrationUrl: null,
		capacity: null,
		status: "published",
		source: "local",
		seriesId: null,
		externalId: null,
		htmlLink: null,
	},
];
check(
	"filter by category",
	filterEvents(events, { categories: ["kurs"] }).map((e) => e.slug),
	["a"]
);
check(
	"filter by format",
	filterEvents(events, { formats: ["fysisk"] }).map((e) => e.slug),
	["b"]
);
check("filter empty means all", filterEvents(events, {}).length, 2);
check(
	"onlyUpcoming drops past",
	onlyUpcoming(events, new Date("2027-01-15T00:00:00Z")).map((e) => e.slug),
	["b"]
);

// --- ics ---
const ics = buildIcs(events, {
	calendarName: "Test",
	siteUrl: "https://visdeg.no",
});
check("ics has 2 events", (ics.match(/BEGIN:VEVENT/g) ?? []).length, 2);
check("ics url line", ics.includes("URL:https://visdeg.no/events/a"), true);
check("ics crlf", ics.includes("\r\n"), true);
check("ics ends", ics.trimEnd().endsWith("END:VCALENDAR"), true);

const [firstEvent] = events;
if (!firstEvent) {
	throw new Error("testdata mangler arrangement");
}
const tricky = buildIcs(
	[{ ...firstEvent, description: "Linje; med, tegn\nog \\ slash" }],
	{ calendarName: "Test" }
);
check(
	"ics escapes",
	tricky.includes("Linje\\; med\\, tegn\\nog \\\\ slash"),
	true
);

// --- google add link ---
const g = googleCalendarUrl(firstEvent, "https://visdeg.no");
check(
	"google link host",
	g.startsWith("https://calendar.google.com/calendar/render?action=TEMPLATE"),
	true
);
check(
	"google link dates",
	g.includes("dates=20270101T090000Z%2F20270101T100000Z"),
	true
);

// --- google mapping ---
const mapped = mapGoogleEvent({
	id: "abc",
	summary: "Makkerlunsj",
	description: "Koselig lunsj.\nPåmelding: https://start.visdeg.no/lunsj",
	location: "Makkerbasen",
	start: { dateTime: "2027-03-01T11:30:00+01:00", timeZone: "Europe/Oslo" },
	end: { dateTime: "2027-03-01T13:00:00+01:00", timeZone: "Europe/Oslo" },
	extendedProperties: {
		private: { category: "makkerlunsj", format: "fysisk", price: "Gratis" },
	},
});
check("google map category", mapped?.category, "makkerlunsj");
check("google map price", mapped?.price, "Gratis");
check(
	"google map registration from description",
	mapped?.registrationUrl,
	"https://start.visdeg.no/lunsj"
);
check("google map source", mapped?.source, "google");
check("google map slug", mapped?.slug, "makkerlunsj-2027-03-01");

const allDayGoogle = mapGoogleEvent({
	summary: "Hinderløype",
	start: { date: "2027-05-01" },
	end: { date: "2027-05-02" },
	extendedProperties: { private: { category: "ukjent-type", format: "rart" } },
});
check("google all day", allDayGoogle?.allDay, true);
check("google unknown category fallback", allDayGoogle?.category, "annet");
check("google unknown format fallback", allDayGoogle?.format, "fysisk");

check("google missing dates", mapGoogleEvent({ summary: "Uten dato" }), null);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
