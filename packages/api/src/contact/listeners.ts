import {
	ContactConfirmationEmail,
	ContactNotificationEmail,
	contactConfirmationText,
	contactNotificationText,
} from "@visDeg/resend";

import type { ContactListener, ContactSubmission, MailRuntime } from "./types";

function formatReceivedAt(date: Date): string {
	return new Intl.DateTimeFormat("nb-NO", {
		dateStyle: "long",
		timeStyle: "short",
		timeZone: "Europe/Oslo",
	}).format(date);
}

function replyHref(submission: ContactSubmission): string {
	return `mailto:${submission.email}?subject=${encodeURIComponent(
		`Re: ${submission.subject}`
	)}`;
}

/**
 * Lytterne som kjører når kontaktskjemaet brukes. Rekkefølgen er ikke
 * viktig – de kjøres parallelt – men `critical` avgjør hva brukeren får se.
 *
 * Vil dere senere lagre henvendelser i D1, sende Slack-varsel eller legge
 * avsenderen i en e-postliste, er det bare å legge til en ny lytter her.
 */
export const contactListeners: readonly ContactListener[] = [
	{
		// Kunden skal aldri tro at meldingen er mottatt hvis vi ikke har fått den.
		name: "team-notification",
		critical: true,
		async run(submission, mail: MailRuntime) {
			const receivedAt = formatReceivedAt(submission.receivedAt);

			await mail.client.send({
				from: mail.from,
				to: mail.to,
				replyTo: submission.email,
				subject: `Ny henvendelse: ${submission.subject}`,
				react: ContactNotificationEmail({
					name: submission.name,
					email: submission.email,
					phone: submission.phone,
					subject: submission.subject,
					message: submission.message,
					receivedAt,
					replyHref: replyHref(submission),
				}),
				text: contactNotificationText({
					name: submission.name,
					email: submission.email,
					phone: submission.phone,
					subject: submission.subject,
					message: submission.message,
					receivedAt,
				}),
			});
		},
	},
	{
		// Kvitteringen er hyggelig, men ikke avgjørende for at vi har meldingen.
		name: "sender-confirmation",
		critical: false,
		async run(submission, mail: MailRuntime) {
			await mail.client.send({
				from: mail.from,
				to: submission.email,
				replyTo: mail.replyToEmail,
				subject: `Vi har mottatt meldingen din – ${submission.subject}`,
				react: ContactConfirmationEmail({
					name: submission.name,
					subject: submission.subject,
					message: submission.message,
					replyToEmail: mail.replyToEmail,
				}),
				text: contactConfirmationText({
					name: submission.name,
					subject: submission.subject,
					message: submission.message,
					replyToEmail: mail.replyToEmail,
				}),
			});
		},
	},
];
