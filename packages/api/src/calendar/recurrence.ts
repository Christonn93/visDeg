import type { RecurrenceFrequencyId } from "./constants";

export interface Occurrence {
	endAt: Date;
	startAt: Date;
}

export interface RecurrenceInput {
	/** Antall forekomster som skal opprettes, inkludert den første. */
	count: number;
	frequency: RecurrenceFrequencyId;
}

function addMonths(anchor: Date, months: number): Date {
	const next = new Date(anchor.getTime());
	const targetMonth = next.getMonth() + months;
	const day = next.getDate();
	next.setDate(1);
	next.setMonth(targetMonth);
	// Unngå at 31. januar blir 3. mars når neste måned er kortere.
	const daysInMonth = new Date(
		next.getFullYear(),
		next.getMonth() + 1,
		0
	).getDate();
	next.setDate(Math.min(day, daysInMonth));
	return next;
}

/**
 * Lager konkrete forekomster for en gjentakende serie. Vi lagrer én rad per
 * forekomst i stedet for en RRULE, slik at hver dato kan redigeres eller
 * avlyses individuelt og eksporteres direkte til Google Calendar.
 */
export function buildOccurrences(
	firstStart: Date,
	firstEnd: Date,
	recurrence: RecurrenceInput
): Occurrence[] {
	const count = Math.max(1, Math.min(104, Math.trunc(recurrence.count)));
	const durationMs = Math.max(0, firstEnd.getTime() - firstStart.getTime());
	const occurrences: Occurrence[] = [];

	for (let index = 0; index < count; index += 1) {
		let startAt: Date;
		if (recurrence.frequency === "weekly") {
			startAt = new Date(
				firstStart.getTime() + index * 7 * 24 * 60 * 60 * 1000
			);
		} else if (recurrence.frequency === "biweekly") {
			startAt = new Date(
				firstStart.getTime() + index * 14 * 24 * 60 * 60 * 1000
			);
		} else {
			startAt = addMonths(firstStart, index);
		}
		occurrences.push({
			startAt,
			endAt: new Date(startAt.getTime() + durationMs),
		});
	}

	return occurrences;
}

/** Stabil, lesbar slug: tittel + dato, f.eks. markedsforingsmandag-2027-01-25 */
export function eventSlug(title: string, startAt: Date): string {
	const base = title
		.toLowerCase()
		.replaceAll("æ", "ae")
		.replaceAll("ø", "o")
		.replaceAll("å", "a")
		.normalize("NFD")
		.replace(/[\u0300-\u036F]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 60);

	const date = startAt.toISOString().slice(0, 10);
	return `${base || "arrangement"}-${date}`;
}
