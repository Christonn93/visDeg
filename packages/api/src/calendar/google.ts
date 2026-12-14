import {
	EVENT_CATEGORY_IDS,
	EVENT_FORMAT_IDS,
	type EventCategoryId,
	type EventFormatId,
} from "./constants";
import { eventSlug } from "./recurrence";
import type { PublicEvent } from "./types";

const API_ROOT = "https://www.googleapis.com/calendar/v3";

export interface GoogleCalendarConfig {
	apiKey: string;
	calendarId: string;
}

interface GoogleEventDate {
	date?: string;
	dateTime?: string;
	timeZone?: string;
}

interface GoogleEvent {
	description?: string;
	end?: GoogleEventDate;
	extendedProperties?: {
		private?: Record<string, string>;
		shared?: Record<string, string>;
	};
	htmlLink?: string;
	id?: string;
	location?: string;
	start?: GoogleEventDate;
	status?: string;
	summary?: string;
}

interface GoogleEventList {
	items?: GoogleEvent[];
	nextPageToken?: string;
}

function pickEnum<T extends string>(
	value: string | undefined,
	allowed: readonly T[],
	fallback: T
): T {
	return allowed.includes(value as T) ? (value as T) : fallback;
}

function toDate(value: GoogleEventDate | undefined): Date | null {
	if (!value) {
		return null;
	}
	const raw = value.dateTime ?? value.date;
	if (!raw) {
		return null;
	}
	const parsed = new Date(raw);
	return Number.isNaN(parsed.getTime()) ? null : parsed;
}

function isAllDay(value: GoogleEventDate | undefined): boolean {
	return Boolean(value?.date && !value.dateTime);
}

const REGISTRATION_PATTERN =
	/^(?:Påmelding|Registrering|Påmeld(?:ing)?)\s*:\s*(\S+)/im;

/**
 * Google lagrer nøklene eksakt som de er skrevet, så både camelCase og
 * lowercase må sjekkes – de er to forskjellige nøkler i extendedProperties.
 */
function pickRegistrationUrl(
	properties: Record<string, string | undefined>
): string | null {
	// Google lagrer nøklene eksakt slik de er skrevet. Camelcase og lowercase er
	// derfor to forskjellige nøkler, og begge må leses hver for seg.
	const camelCase = properties.registrationUrl;
	if (camelCase) {
		return camelCase;
	}
	return properties.registrationurl ?? null;
}

function extractRegistrationUrl(
	event: GoogleEvent,
	properties: Record<string, string | undefined>
): string | null {
	const fromProperties = pickRegistrationUrl(properties);
	if (fromProperties) {
		return fromProperties;
	}
	const match = event.description?.match(REGISTRATION_PATTERN);
	return match?.[1] ?? null;
}

export function mapGoogleEvent(event: GoogleEvent): PublicEvent | null {
	const startAt = toDate(event.start);
	const endAt = toDate(event.end);
	if (!(startAt && endAt)) {
		return null;
	}

	const properties = {
		...event.extendedProperties?.shared,
		...event.extendedProperties?.private,
	};

	const title = event.summary?.trim() || "Arrangement";
	const externalId = event.id ?? null;

	return {
		id: externalId
			? `google:${externalId}`
			: `google:${eventSlug(title, startAt)}`,
		slug: eventSlug(title, startAt),
		title,
		description: event.description ?? "",
		category: pickEnum<EventCategoryId>(
			properties.category,
			EVENT_CATEGORY_IDS,
			"annet"
		),
		format: pickEnum<EventFormatId>(
			properties.format,
			EVENT_FORMAT_IDS,
			"fysisk"
		),
		locationName: event.location ?? null,
		locationAddress: properties.address ?? null,
		startAt: startAt.toISOString(),
		endAt: endAt.toISOString(),
		allDay: isAllDay(event.start),
		timezone: event.start?.timeZone ?? "Europe/Oslo",
		price: properties.price ?? null,
		priceNote: properties.priceNote ?? null,
		registrationUrl: extractRegistrationUrl(event, properties),
		capacity: properties.capacity ? Number(properties.capacity) : null,
		status: "published",
		source: "google",
		seriesId: null,
		externalId,
		htmlLink: event.htmlLink ?? null,
	};
}

export interface FetchRange {
	from: Date;
	to: Date;
}

/**
 * Leser et offentlig Google-kalender via API-nøkkel. Ingen OAuth eller
 * service account trengs for lesing, og ingenting aktiveres før både
 * GOOGLE_CALENDAR_ID og GOOGLE_CALENDAR_API_KEY er satt.
 */
export async function fetchGoogleEvents(
	config: GoogleCalendarConfig,
	range: FetchRange,
	fetchImpl: typeof fetch = fetch
): Promise<PublicEvent[]> {
	const events: PublicEvent[] = [];

	/** Henter én side og kaller seg selv for neste. Maks ti sider. */
	async function fetchPage(
		pageToken: string | undefined,
		page: number
	): Promise<void> {
		if (page >= 10) {
			return;
		}

		const params = new URLSearchParams({
			key: config.apiKey,
			timeMin: range.from.toISOString(),
			timeMax: range.to.toISOString(),
			singleEvents: "true",
			orderBy: "startTime",
			maxResults: "2500",
		});
		if (pageToken) {
			params.set("pageToken", pageToken);
		}

		const url = `${API_ROOT}/calendars/${encodeURIComponent(config.calendarId)}/events?${params.toString()}`;
		const response = await fetchImpl(url, {
			headers: { accept: "application/json" },
		});

		if (!response.ok) {
			throw new Error(
				`Google Calendar svarte ${response.status} ${response.statusText}`
			);
		}

		const body = (await response.json()) as GoogleEventList;
		for (const item of body.items ?? []) {
			if (item.status === "cancelled") {
				continue;
			}
			const mapped = mapGoogleEvent(item);
			if (mapped) {
				events.push(mapped);
			}
		}

		if (body.nextPageToken) {
			await fetchPage(body.nextPageToken, page + 1);
		}
	}

	await fetchPage(undefined, 0);
	return events;
}
