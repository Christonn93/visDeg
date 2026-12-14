export const OSLO_TIMEZONE = "Europe/Oslo";

const longDate = new Intl.DateTimeFormat("nb-NO", {
	timeZone: OSLO_TIMEZONE,
	weekday: "long",
	day: "numeric",
	month: "long",
	year: "numeric",
});

const shortDate = new Intl.DateTimeFormat("nb-NO", {
	timeZone: OSLO_TIMEZONE,
	weekday: "short",
	day: "numeric",
	month: "short",
});

const time = new Intl.DateTimeFormat("nb-NO", {
	timeZone: OSLO_TIMEZONE,
	hour: "2-digit",
	minute: "2-digit",
});

const dayKeyFormatter = new Intl.DateTimeFormat("en-CA", {
	timeZone: OSLO_TIMEZONE,
	year: "numeric",
	month: "2-digit",
	day: "2-digit",
});

const monthFormatter = new Intl.DateTimeFormat("nb-NO", {
	timeZone: OSLO_TIMEZONE,
	month: "long",
	year: "numeric",
});

const DAY_MS = 24 * 60 * 60 * 1000;

export function formatLongDate(iso: string): string {
	return longDate.format(new Date(iso));
}

export function formatShortDate(iso: string): string {
	return shortDate.format(new Date(iso));
}

export function formatTime(iso: string): string {
	return time.format(new Date(iso));
}

/** "2027-01-25", alltid i norsk tid. */
export function dayKey(iso: string): string {
	return dayKeyFormatter.format(new Date(iso));
}

/** "2027-01" */
export function monthKey(iso: string): string {
	return dayKey(iso).slice(0, 7);
}

export function currentMonthKey(now: Date = new Date()): string {
	return monthKey(now.toISOString());
}

export function shiftMonthKey(key: string, delta: number): string {
	const [year, month] = key.split("-").map(Number);
	const date = new Date(Date.UTC(year, (month ?? 1) - 1 + delta, 1));
	return `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
}

export function monthLabel(key: string): string {
	const [year, month] = key.split("-").map(Number);
	if (!(year && month)) {
		return key;
	}
	return monthFormatter.format(new Date(Date.UTC(year, month - 1, 1, 12)));
}

export function formatTimeRange(
	startIso: string,
	endIso: string,
	allDay: boolean
): string {
	if (allDay) {
		return "Hele dagen";
	}
	const start = formatTime(startIso);
	const end = formatTime(endIso);
	return start === end ? start : `${start}–${end}`;
}

export interface CalendarCell {
	day: number;
	inMonth: boolean;
	key: string;
}

/**
 * 6 uker x 7 dager, med mandag først – samme rutenett uansett måned, slik at
 * høyden ikke hopper når brukeren blar.
 */
export function monthCells(key: string): CalendarCell[] {
	const [year, month] = key.split("-").map(Number);
	if (!(year && month)) {
		return [];
	}
	const firstOfMonth = new Date(Date.UTC(year, month - 1, 1));
	const weekday = (firstOfMonth.getUTCDay() + 6) % 7; // mandag = 0
	const gridStart = new Date(firstOfMonth.getTime() - weekday * DAY_MS);

	const cells: CalendarCell[] = [];
	for (let index = 0; index < 42; index += 1) {
		const date = new Date(gridStart.getTime() + index * DAY_MS);
		const cellKey = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}-${String(date.getUTCDate()).padStart(2, "0")}`;
		cells.push({
			key: cellKey,
			day: date.getUTCDate(),
			inMonth: date.getUTCMonth() === month - 1,
		});
	}

	return cells;
}

export const WEEKDAY_LABELS = ["man", "tir", "ons", "tor", "fre", "lør", "søn"];
