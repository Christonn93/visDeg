import { buildIcs, googleCalendarUrl } from "@visDeg/api/calendar/ics";
import type { PublicEvent } from "@visDeg/api/calendar/types";
import { stripTrailingSlash } from "@visDeg/api/text/url";
import { ENV } from "@/env.public";

export const SITE_URL = "https://visdeg.no";

export function googleCalendarLink(event: PublicEvent): string {
	return googleCalendarUrl(event, SITE_URL);
}

export function icsFeedUrl(): string {
	return `${stripTrailingSlash(ENV.VITE_SERVER_URL)}/events.ics`;
}

export function icsEventUrl(slug: string): string {
	return `${stripTrailingSlash(ENV.VITE_SERVER_URL)}/events/${encodeURIComponent(slug)}/calendar.ics`;
}

/** Last ned én hendelse som .ics uten serverrunde. */
export function downloadEventIcs(event: PublicEvent): void {
	const ics = buildIcs([event], {
		calendarName: event.title,
		siteUrl: SITE_URL,
	});
	const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
	const url = URL.createObjectURL(blob);
	const link = document.createElement("a");
	link.href = url;
	link.download = `${event.slug}.ics`;
	link.click();
	URL.revokeObjectURL(url);
}

export function eventPageUrl(slug: string): string {
	return `${SITE_URL}/events/${slug}`;
}
