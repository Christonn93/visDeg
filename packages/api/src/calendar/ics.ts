import { stripTrailingSlash } from "../text/url";
import type { PublicEvent } from "./types";

const CRLF = "\r\n";

function escapeText(value: string): string {
	return value
		.replaceAll("\\", "\\\\")
		.replaceAll(";", "\\;")
		.replaceAll(",", "\\,")
		.replaceAll(/\r?\n/g, "\\n");
}

/** RFC 5545: brett linjer på 75 oktetter. */
function fold(line: string): string {
	if (line.length <= 75) {
		return line;
	}
	const parts: string[] = [];
	let rest = line;
	parts.push(rest.slice(0, 75));
	rest = rest.slice(75);
	while (rest.length > 0) {
		parts.push(` ${rest.slice(0, 74)}`);
		rest = rest.slice(74);
	}
	return parts.join(CRLF);
}

function utcStamp(date: Date): string {
	return `${date.toISOString().replaceAll("-", "").replaceAll(":", "").slice(0, 15)}Z`;
}

function dateStamp(date: Date): string {
	return date.toISOString().slice(0, 10).replaceAll("-", "");
}

function locationOf(event: PublicEvent): string | null {
	const parts = [event.locationName, event.locationAddress].filter(
		(part): part is string => Boolean(part)
	);
	return parts.length > 0 ? parts.join(", ") : null;
}

export interface IcsOptions {
	calendarName: string;
	now?: Date;
	/** Grunn-URL for arrangementssiden, f.eks. https://visdeg.no */
	siteUrl?: string;
}

export function buildIcs(
	events: readonly PublicEvent[],
	options: IcsOptions
): string {
	const now = options.now ?? new Date();
	const lines: string[] = [
		"BEGIN:VCALENDAR",
		"VERSION:2.0",
		"PRODID:-//VisDEG//Arrangementer//NO",
		"CALSCALE:GREGORIAN",
		"METHOD:PUBLISH",
		`X-WR-CALNAME:${escapeText(options.calendarName)}`,
		"X-WR-TIMEZONE:Europe/Oslo",
	];

	for (const event of events) {
		const start = new Date(event.startAt);
		const end = new Date(event.endAt);

		lines.push("BEGIN:VEVENT");
		lines.push(`UID:${event.id}@visdeg.no`);
		lines.push(`DTSTAMP:${utcStamp(now)}`);

		if (event.allDay) {
			const endDate = new Date(end.getTime());
			endDate.setUTCDate(endDate.getUTCDate() + 1);
			lines.push(`DTSTART;VALUE=DATE:${dateStamp(start)}`);
			lines.push(`DTEND;VALUE=DATE:${dateStamp(endDate)}`);
		} else {
			lines.push(`DTSTART:${utcStamp(start)}`);
			lines.push(`DTEND:${utcStamp(end)}`);
		}

		lines.push(`SUMMARY:${escapeText(event.title)}`);
		if (event.description) {
			lines.push(`DESCRIPTION:${escapeText(event.description)}`);
		}
		const location = locationOf(event);
		if (location) {
			lines.push(`LOCATION:${escapeText(location)}`);
		}
		if (event.registrationUrl) {
			lines.push(`URL:${event.registrationUrl}`);
		} else if (options.siteUrl) {
			lines.push(
				`URL:${stripTrailingSlash(options.siteUrl)}/events/${event.slug}`
			);
		}
		if (event.status === "cancelled") {
			lines.push("STATUS:CANCELLED");
		}
		lines.push("END:VEVENT");
	}

	lines.push("END:VCALENDAR");

	return `${lines.map(fold).join(CRLF)}${CRLF}`;
}

/** Google Calendar «legg til»-lenke uten behov for API-tilgang. */
export function googleCalendarUrl(
	event: PublicEvent,
	siteUrl?: string
): string {
	const start = new Date(event.startAt);
	const end = new Date(event.endAt);
	const params = new URLSearchParams({
		action: "TEMPLATE",
		text: event.title,
		dates: `${utcStamp(start)}/${utcStamp(end)}`,
		details: [
			event.description,
			event.price ? `Pris: ${event.price}` : "",
			event.registrationUrl ? `Påmelding: ${event.registrationUrl}` : "",
			siteUrl ? `${stripTrailingSlash(siteUrl)}/events/${event.slug}` : "",
		]
			.filter(Boolean)
			.join("\n\n"),
	});

	const location = locationOf(event);
	if (location) {
		params.set("location", location);
	}

	return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
