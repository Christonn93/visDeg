import type { Database } from "@visDeg/db";
import { event, type NewEventRow } from "@visDeg/db/schema/event";
import { and, eq, gte, like, ne } from "drizzle-orm";

import { allocateSlug, slugPrefix } from "../slug/allocate";

import {
	buildOccurrences,
	eventSlug,
	type RecurrenceInput,
} from "./recurrence";
import { type PublicEvent, toPublicEvent } from "./types";

export interface EventInput {
	allDay?: boolean;
	capacity?: number | null;
	category?: string;
	description?: string;
	endAt: string;
	format?: string;
	locationAddress?: string | null;
	locationName?: string | null;
	price?: string | null;
	priceNote?: string | null;
	registrationUrl?: string | null;
	startAt: string;
	status?: string;
	timezone?: string;
	title: string;
}

function parseRange(startAt: string, endAt: string) {
	const start = new Date(startAt);
	const end = new Date(endAt);
	if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
		throw new Error("Start- og sluttdato må være gyldige datoer");
	}
	if (end.getTime() < start.getTime()) {
		throw new Error("Sluttdato kan ikke være før startdato");
	}
	return { start, end };
}

/** Alle slugnøkler som kan kollidere med `base`, hentet i én spørring. */
async function takenSlugs(
	db: Database,
	base: string,
	ignoreId?: string
): Promise<Set<string>> {
	const rows = await db
		.select({ slug: event.slug })
		.from(event)
		.where(
			ignoreId
				? and(like(event.slug, slugPrefix(base)), ne(event.id, ignoreId))
				: like(event.slug, slugPrefix(base))
		);
	return new Set(rows.map((row) => row.slug));
}

async function uniqueSlug(
	db: Database,
	base: string,
	ignoreId?: string
): Promise<string> {
	return allocateSlug(await takenSlugs(db, base, ignoreId), base);
}

function toRowValues(values: EventInput): Omit<NewEventRow, "id" | "slug"> {
	const { start, end } = parseRange(values.startAt, values.endAt);
	return {
		title: values.title.trim(),
		description: values.description ?? "",
		category: values.category ?? "annet",
		format: values.format ?? "fysisk",
		locationName: values.locationName ?? null,
		locationAddress: values.locationAddress ?? null,
		startAt: start,
		endAt: end,
		allDay: values.allDay ?? false,
		timezone: values.timezone ?? "Europe/Oslo",
		price: values.price ?? null,
		priceNote: values.priceNote ?? null,
		registrationUrl: values.registrationUrl ?? null,
		capacity: values.capacity ?? null,
		status: values.status ?? "draft",
	};
}

export async function createEvent(
	db: Database,
	values: EventInput
): Promise<PublicEvent> {
	const row = toRowValues(values);
	const slug = await uniqueSlug(db, eventSlug(row.title, row.startAt));
	const id = crypto.randomUUID();

	const [created] = await db
		.insert(event)
		.values({ ...row, id, slug })
		.returning();

	if (!created) {
		throw new Error("Kunne ikke opprette arrangementet");
	}

	return toPublicEvent(created);
}

export async function createEventSeries(
	db: Database,
	values: EventInput,
	recurrence: RecurrenceInput
): Promise<PublicEvent[]> {
	const row = toRowValues(values);
	const occurrences = buildOccurrences(row.startAt, row.endAt, recurrence);
	const seriesId = crypto.randomUUID();

	// Alle datoene deler tittel, så én spørring på tittelprefikset fanger
	// samtlige kollisjoner. Resten fordeles i minnet.
	const [first] = occurrences;
	if (!first) {
		throw new Error("Serien mangler forekomster");
	}
	const taken = await takenSlugs(db, eventSlug(row.title, first.startAt));

	const inserts: NewEventRow[] = occurrences.map((occurrence) => ({
		...row,
		id: crypto.randomUUID(),
		slug: allocateSlug(taken, eventSlug(row.title, occurrence.startAt)),
		seriesId,
		startAt: occurrence.startAt,
		endAt: occurrence.endAt,
	}));

	const created = await db.insert(event).values(inserts).returning();
	return created.map(toPublicEvent);
}

export async function updateEvent(
	db: Database,
	id: string,
	values: Partial<EventInput>
): Promise<PublicEvent | null> {
	const [existing] = await db
		.select()
		.from(event)
		.where(eq(event.id, id))
		.limit(1);

	if (!existing) {
		return null;
	}

	const merged = toRowValues({
		...values,
		title: values.title ?? existing.title,
		startAt: values.startAt ?? existing.startAt.toISOString(),
		endAt: values.endAt ?? existing.endAt.toISOString(),
		description: values.description ?? existing.description,
		category: values.category ?? existing.category,
		format: values.format ?? existing.format,
		locationName:
			values.locationName === undefined
				? existing.locationName
				: values.locationName,
		locationAddress:
			values.locationAddress === undefined
				? existing.locationAddress
				: values.locationAddress,
		allDay: values.allDay ?? existing.allDay,
		timezone: values.timezone ?? existing.timezone,
		price: values.price === undefined ? existing.price : values.price,
		priceNote:
			values.priceNote === undefined ? existing.priceNote : values.priceNote,
		registrationUrl:
			values.registrationUrl === undefined
				? existing.registrationUrl
				: values.registrationUrl,
		capacity:
			values.capacity === undefined ? existing.capacity : values.capacity,
		status: values.status ?? existing.status,
	});

	const slug =
		values.title || values.startAt
			? await uniqueSlug(db, eventSlug(merged.title, merged.startAt), id)
			: existing.slug;

	const [updated] = await db
		.update(event)
		.set({ ...merged, slug })
		.where(eq(event.id, id))
		.returning();

	return updated ? toPublicEvent(updated) : null;
}

/** Brukes av admin-UI for å vise hvor mange forekomster en serie har igjen. */
export async function countFutureInSeries(
	db: Database,
	seriesId: string,
	now: Date = new Date()
): Promise<number> {
	const rows = await db
		.select({ id: event.id })
		.from(event)
		.where(and(eq(event.seriesId, seriesId), gte(event.endAt, now)));
	return rows.length;
}
