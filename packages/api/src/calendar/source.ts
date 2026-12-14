import type { Database } from "@visDeg/db";
import { event } from "@visDeg/db/schema/event";
import { and, asc, gte } from "drizzle-orm";

import type { GoogleCalendarConfig } from "./google";
import { fetchGoogleEvents } from "./google";
import {
	type EventFilters,
	filterEvents,
	onlyUpcoming,
	type PublicEvent,
	sortByStart,
	toPublicEvent,
} from "./types";

export type CalendarSourceMode = "local" | "google" | "merged";

export interface CalendarConfig {
	google: GoogleCalendarConfig | null;
	source: CalendarSourceMode;
}

export const DEFAULT_CALENDAR_CONFIG: CalendarConfig = {
	source: "local",
	google: null,
};

export const DEFAULT_RANGE_MONTHS = 18;

export interface LoadEventsOptions {
	fetchImpl?: typeof fetch;
	filters?: EventFilters;
	from?: Date;
	includePast?: boolean;
	limit?: number;
	now?: Date;
	to?: Date;
}

export function defaultRange(
	now: Date = new Date(),
	months = DEFAULT_RANGE_MONTHS
) {
	const from = new Date(now.getTime());
	from.setUTCDate(from.getUTCDate() - 1);
	const to = new Date(now.getTime());
	to.setUTCMonth(to.getUTCMonth() + months);
	return { from, to };
}

async function loadLocalEvents(
	db: Database,
	from: Date,
	includePast: boolean
): Promise<PublicEvent[]> {
	const rows = includePast
		? await db.select().from(event).orderBy(asc(event.startAt))
		: await db
				.select()
				.from(event)
				.where(and(gte(event.endAt, from)))
				.orderBy(asc(event.startAt));

	return rows
		.filter((row) =>
			includePast ? row.status !== "cancelled" : row.status === "published"
		)
		.map(toPublicEvent);
}

function dedupe(events: readonly PublicEvent[]): PublicEvent[] {
	const seen = new Set<string>();
	const result: PublicEvent[] = [];
	for (const item of events) {
		const key = item.externalId ?? item.id;
		if (seen.has(key)) {
			continue;
		}
		seen.add(key);
		result.push(item);
	}
	return result;
}

/**
 * Én inngang for alle kilder. Google er valgt bort med mindre
 * `config.source` sier noe annet OG legitimasjon finnes, slik at et manglende
 * oppsett aldri tar ned kalenderen.
 */
export async function loadPublicEvents(
	db: Database,
	config: CalendarConfig,
	options: LoadEventsOptions = {}
): Promise<PublicEvent[]> {
	const now = options.now ?? new Date();
	const range =
		options.from || options.to
			? {
					from: options.from ?? defaultRange(now).from,
					to: options.to ?? defaultRange(now).to,
				}
			: defaultRange(now);

	const useGoogle =
		(config.source === "google" || config.source === "merged") &&
		config.google !== null;

	const localEvents =
		config.source === "google" && useGoogle
			? []
			: await loadLocalEvents(db, range.from, options.includePast ?? false);

	let googleEvents: PublicEvent[] = [];
	if (useGoogle && config.google) {
		try {
			googleEvents = await fetchGoogleEvents(
				config.google,
				range,
				options.fetchImpl
			);
		} catch (error) {
			console.error("Kunne ikke hente Google Calendar", error);
			googleEvents = [];
		}
	}

	const merged =
		config.source === "merged"
			? dedupe([...localEvents, ...googleEvents])
			: [...localEvents, ...googleEvents];

	const upcoming = options.includePast ? merged : onlyUpcoming(merged, now);

	const filtered = filterEvents(upcoming, options.filters ?? {});
	const sorted = sortByStart(filtered);

	return options.limit ? sorted.slice(0, options.limit) : sorted;
}

export async function loadEventBySlug(
	db: Database,
	config: CalendarConfig,
	slug: string,
	options: { includeUnpublished?: boolean; fetchImpl?: typeof fetch } = {}
): Promise<PublicEvent | null> {
	const events = await loadPublicEvents(db, config, {
		from: new Date(0),
		to: new Date("2100-01-01T00:00:00.000Z"),
		includePast: true,
		fetchImpl: options.fetchImpl,
	});

	const match = events.find((item) => item.slug === slug);
	if (!match) {
		return null;
	}
	if (!options.includeUnpublished && match.status !== "published") {
		return null;
	}
	return match;
}
