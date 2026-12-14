import type {
	CalendarConfig,
	CalendarSourceMode,
} from "@visDeg/api/calendar/source";
import type { MailRuntime } from "@visDeg/api/contact/types";
import { createAuth as createConfiguredAuth } from "@visDeg/auth";
import { createDb, type Database } from "@visDeg/db";
import { createMailClient } from "@visDeg/resend";

import { ENV } from "./env.server";

export function getDb(): Database {
	return createDb(ENV);
}

export async function createAuth(database?: Database) {
	return createConfiguredAuth(ENV, database ?? (await getDb()));
}

function normalizeSource(value: string | undefined): CalendarSourceMode {
	return value === "google" || value === "merged" ? value : "local";
}

/**
 * Én plass å skru på Google Calendar. Når GOOGLE_CALENDAR_ID og
 * GOOGLE_CALENDAR_API_KEY er satt (og EVENTS_SOURCE er google eller merged),
 * leses kalenderen direkte fra Google. Uten dem brukes bare databasen.
 */
export function getCalendarConfig(): CalendarConfig {
	const calendarId = ENV.GOOGLE_CALENDAR_ID?.trim() ?? "";
	const apiKey = ENV.GOOGLE_CALENDAR_API_KEY?.trim() ?? "";
	const source = normalizeSource(ENV.EVENTS_SOURCE);

	const google =
		calendarId.length > 0 && apiKey.length > 0 ? { calendarId, apiKey } : null;

	if (source !== "local" && google === null) {
		console.warn(
			`EVENTS_SOURCE=${source} er satt, men GOOGLE_CALENDAR_ID/GOOGLE_CALENDAR_API_KEY mangler. Bruker lokal database.`
		);
	}

	return { source: google === null ? "local" : source, google };
}

export function getAdminEmails(): string[] {
	return (ENV.ADMIN_EMAILS ?? "")
		.split(",")
		.map((email) => email.trim().toLowerCase())
		.filter(Boolean);
}

function parseRecipients(
	value: string | undefined,
	fallback: string
): string[] {
	const recipients = (value ?? "")
		.split(",")
		.map((email) => email.trim())
		.filter(Boolean);
	return recipients.length > 0 ? recipients : [fallback];
}

/**
 * E-postoppsett for kontaktskjemaet. Returnerer null uten API-nøkkel, slik at
 * skjemaet feiler ærlig i stedet for å påstå at meldingen er sendt.
 */
export function getMailRuntime(): MailRuntime | null {
	const apiKey = ENV.RESEND_API_KEY?.trim();
	if (!apiKey) {
		return null;
	}

	const recipients = parseRecipients(ENV.CONTACT_TO_EMAIL, "post@visdeg.no");

	return {
		client: createMailClient({ apiKey }),
		from: ENV.CONTACT_FROM_EMAIL?.trim() || "VisDEG <post@visdeg.no>",
		to: recipients,
		replyToEmail: recipients[0] ?? "post@visdeg.no",
	};
}

/** Cloudflare setter CF-Connecting-IP; X-Forwarded-For er reserve i dev. */
export function getClientIp(request: Request): string {
	const cloudflareIp = request.headers.get("cf-connecting-ip");
	if (cloudflareIp) {
		return cloudflareIp.trim();
	}
	const forwarded = request.headers.get("x-forwarded-for");
	if (forwarded) {
		return forwarded.split(",")[0]?.trim() ?? "unknown";
	}
	return "unknown";
}
