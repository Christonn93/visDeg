import type { EventRow } from "@visDeg/db/schema/event";

import type {
	EventCategoryId,
	EventFormatId,
	EventSourceId,
	EventStatusId,
} from "./constants";

/**
 * Nøytralt arrangement format som både databasen og Google Calendar mapper til.
 * Datoer sendes som ISO-strenger over tRPC.
 */
export interface PublicEvent {
	allDay: boolean;
	capacity: number | null;
	category: EventCategoryId;
	description: string;
	endAt: string;
	externalId: string | null;
	format: EventFormatId;
	htmlLink: string | null;
	id: string;
	locationAddress: string | null;
	locationName: string | null;
	price: string | null;
	priceNote: string | null;
	registrationUrl: string | null;
	seriesId: string | null;
	slug: string;
	source: EventSourceId;
	startAt: string;
	status: EventStatusId;
	timezone: string;
	title: string;
}

export function toPublicEvent(row: EventRow): PublicEvent {
	return {
		id: row.id,
		slug: row.slug,
		title: row.title,
		description: row.description,
		category: row.category as EventCategoryId,
		format: row.format as EventFormatId,
		locationName: row.locationName,
		locationAddress: row.locationAddress,
		startAt: row.startAt.toISOString(),
		endAt: row.endAt.toISOString(),
		allDay: row.allDay,
		timezone: row.timezone,
		price: row.price,
		priceNote: row.priceNote,
		registrationUrl: row.registrationUrl,
		capacity: row.capacity,
		status: row.status as EventStatusId,
		source: row.source as EventSourceId,
		seriesId: row.seriesId,
		externalId: row.externalId,
		htmlLink: null,
	};
}

export interface EventFilters {
	categories?: readonly EventCategoryId[];
	formats?: readonly EventFormatId[];
}

export function filterEvents(
	events: readonly PublicEvent[],
	filters: EventFilters
): PublicEvent[] {
	const { categories, formats } = filters;
	const hasCategories = categories !== undefined && categories.length > 0;
	const hasFormats = formats !== undefined && formats.length > 0;

	if (!(hasCategories || hasFormats)) {
		return [...events];
	}

	return events.filter((event) => {
		const categoryMatch = !hasCategories || categories.includes(event.category);
		const formatMatch = !hasFormats || formats.includes(event.format);
		return categoryMatch && formatMatch;
	});
}

export function sortByStart(events: readonly PublicEvent[]): PublicEvent[] {
	return [...events].sort(
		(a, b) => new Date(a.startAt).getTime() - new Date(b.startAt).getTime()
	);
}

/** Fjerner arrangementer som allerede er ferdige. */
export function onlyUpcoming(
	events: readonly PublicEvent[],
	now: Date = new Date()
): PublicEvent[] {
	const cutoff = now.getTime();
	return events.filter((event) => new Date(event.endAt).getTime() >= cutoff);
}
