/**
 * Felles kalenderkonstanter. Denne fila har ingen avhengigheter, slik at den
 * kan importeres både fra server (tRPC) og fra web (filter-UI).
 */

export const EVENT_CATEGORY_IDS = [
	"markedsforingsmandag",
	"innholdsdag",
	"ferdig-fredag",
	"makkerlunsj",
	"visdeg-inviterer",
	"visdeg-inspirerer",
	"hinderloype",
	"kurs",
	"workshop",
	"nettverksmote",
	"annet",
] as const;

export type EventCategoryId = (typeof EVENT_CATEGORY_IDS)[number];

export const EVENT_CATEGORY_LABELS: Readonly<Record<EventCategoryId, string>> =
	{
		markedsforingsmandag: "Markedsføringsmandag",
		innholdsdag: "Innholdsdag",
		"ferdig-fredag": "Ferdig fredag",
		makkerlunsj: "Makkerlunsj",
		"visdeg-inviterer": "VisDEG inviterer",
		"visdeg-inspirerer": "VisDEG inspirerer",
		hinderloype: "Hinderløype",
		kurs: "Kurs",
		workshop: "Workshop",
		nettverksmote: "Nettverksmøte",
		annet: "Annet",
	};

export const EVENT_CATEGORIES = EVENT_CATEGORY_IDS.map((id) => ({
	id,
	label: EVENT_CATEGORY_LABELS[id],
}));

export const EVENT_FORMAT_IDS = ["fysisk", "digitalt", "hybrid"] as const;

export type EventFormatId = (typeof EVENT_FORMAT_IDS)[number];

export const EVENT_FORMAT_LABELS: Readonly<Record<EventFormatId, string>> = {
	fysisk: "Fysisk",
	digitalt: "Digitalt",
	hybrid: "Hybrid",
};

export const EVENT_FORMATS = EVENT_FORMAT_IDS.map((id) => ({
	id,
	label: EVENT_FORMAT_LABELS[id],
}));

export const EVENT_STATUS_IDS = ["draft", "published", "cancelled"] as const;

export type EventStatusId = (typeof EVENT_STATUS_IDS)[number];

export const EVENT_STATUS_LABELS: Readonly<Record<EventStatusId, string>> = {
	draft: "Utkast",
	published: "Publisert",
	cancelled: "Avlyst",
};

export const EVENT_STATUSES = EVENT_STATUS_IDS.map((id) => ({
	id,
	label: EVENT_STATUS_LABELS[id],
}));

export const EVENT_SOURCES = ["local", "google"] as const;

export type EventSourceId = (typeof EVENT_SOURCES)[number];

export const RECURRENCE_FREQUENCY_IDS = [
	"weekly",
	"biweekly",
	"monthly",
] as const;

export type RecurrenceFrequencyId = (typeof RECURRENCE_FREQUENCY_IDS)[number];

const RECURRENCE_LABELS: Readonly<Record<RecurrenceFrequencyId, string>> = {
	weekly: "Hver uke",
	biweekly: "Annenhver uke",
	monthly: "Hver måned",
};

export const RECURRENCE_FREQUENCIES = RECURRENCE_FREQUENCY_IDS.map((id) => ({
	id,
	label: RECURRENCE_LABELS[id],
}));

export function categoryLabel(id: string): string {
	return EVENT_CATEGORY_LABELS[id as EventCategoryId] ?? id;
}

export function formatLabel(id: string): string {
	return EVENT_FORMAT_LABELS[id as EventFormatId] ?? id;
}

export const CALENDAR_TIMEZONE = "Europe/Oslo";
