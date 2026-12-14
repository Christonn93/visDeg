import { Heading, Link, Text } from "@react-email/components";
import type { ReactElement } from "react";
import {
	EmailButton,
	EmailDetail,
	EmailLayout,
	emailTheme,
} from "../components";

export interface ContactNotificationProps {
	email: string;
	message: string;
	name: string;
	phone?: string | null;
	/** Ferdig formatert, f.eks. "11. desember 2026 kl. 12:04" */
	receivedAt: string;
	replyHref: string;
	subject: string;
}

/**
 * Intern varsling: sendes til VisDEG når noen bruker kontaktskjemaet.
 * `replyTo` settes til avsenderens adresse, så «Svar» treffer riktig person.
 */
export function ContactNotificationEmail({
	name,
	email,
	phone,
	subject,
	message,
	receivedAt,
	replyHref,
}: ContactNotificationProps): ReactElement {
	return (
		<EmailLayout
			footer={
				<Text style={emailTheme.mutedText}>
					Sendt automatisk fra kontaktskjemaet på visdeg.no. Svar direkte på
					denne e-posten for å svare {name}.
				</Text>
			}
			preview={`Ny henvendelse: ${subject}`}
		>
			<Heading style={{ ...emailTheme.heading, fontSize: "20px" }}>
				Ny henvendelse fra nettsiden
			</Heading>

			<EmailDetail label="Fra">{name}</EmailDetail>
			<EmailDetail label="E-post">
				<Link href={`mailto:${email}`} style={{ color: emailTheme.plum }}>
					{email}
				</Link>
			</EmailDetail>
			{phone ? <EmailDetail label="Telefon">{phone}</EmailDetail> : null}
			<EmailDetail label="Emne">{subject}</EmailDetail>
			<EmailDetail label="Mottatt">{receivedAt}</EmailDetail>

			<p style={{ ...emailTheme.label, marginTop: "20px" }}>Melding</p>
			<div style={emailTheme.panel}>
				<Text style={{ ...emailTheme.text, margin: 0, whiteSpace: "pre-wrap" }}>
					{message}
				</Text>
			</div>

			<EmailButton href={replyHref}>Svar på e-post</EmailButton>
		</EmailLayout>
	);
}

export function contactNotificationText({
	name,
	email,
	phone,
	subject,
	message,
	receivedAt,
}: Omit<ContactNotificationProps, "replyHref">): string {
	return [
		"Ny henvendelse fra nettsiden",
		"",
		`Fra: ${name}`,
		`E-post: ${email}`,
		phone ? `Telefon: ${phone}` : null,
		`Emne: ${subject}`,
		`Mottatt: ${receivedAt}`,
		"",
		message,
		"",
		"--",
		"Sendt automatisk fra kontaktskjemaet på visdeg.no.",
	]
		.filter((line): line is string => line !== null)
		.join("\n");
}
