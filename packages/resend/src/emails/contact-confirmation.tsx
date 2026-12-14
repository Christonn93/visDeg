import { Heading, Link, Text } from "@react-email/components";
import type { ReactElement } from "react";
import { EmailButton, EmailLayout, emailTheme } from "../components";

export interface ContactConfirmationProps {
	/** Meldingen slik brukeren skrev den, vist som en kvittering. */
	message: string;
	name: string;
	replyToEmail: string;
	subject: string;
}

/**
 * Kvittering til avsender. Bekrefter at meldingen er mottatt, gjengir den og
 * gir en direktekanal hvis noe haster.
 */
export function ContactConfirmationEmail({
	name,
	subject,
	message,
	replyToEmail,
}: ContactConfirmationProps): ReactElement {
	return (
		<EmailLayout preview="Takk for meldingen – vi har mottatt den">
			<Heading style={emailTheme.heading}>Takk for meldingen, {name}!</Heading>

			<Text style={emailTheme.text}>
				Vi har mottatt henvendelsen din og svarer så fort vi kan – ofte innen én
				virkedag.
			</Text>

			<Text style={emailTheme.mutedText}>
				Dette er en bekreftelse på at meldingen er registrert. Du trenger ikke
				gjøre noe mer.
			</Text>

			<p style={{ ...emailTheme.label, marginTop: "20px" }}>Det du sendte</p>
			<div style={emailTheme.panel}>
				<Text style={{ ...emailTheme.label, margin: "0 0 4px" }}>Emne</Text>
				<Text style={{ ...emailTheme.value, margin: "0 0 12px" }}>
					{subject}
				</Text>
				<Text style={{ ...emailTheme.text, margin: 0, whiteSpace: "pre-wrap" }}>
					{message}
				</Text>
			</div>

			<Text style={emailTheme.text}>
				Haster det? Svar på denne e-posten eller ring oss, så tar vi det med en
				gang.
			</Text>

			<EmailButton href="https://visdeg.no/tjenester" variant="secondary">
				Se hva vi kan hjelpe med
			</EmailButton>

			<Text style={{ ...emailTheme.mutedText, marginTop: "24px" }}>
				Du kan svare direkte på denne e-posten, eller skrive til{" "}
				<Link
					href={`mailto:${replyToEmail}`}
					style={{ color: emailTheme.plum }}
				>
					{replyToEmail}
				</Link>
				.
			</Text>
		</EmailLayout>
	);
}

export function contactConfirmationText({
	name,
	subject,
	message,
	replyToEmail,
}: ContactConfirmationProps): string {
	return [
		`Takk for meldingen, ${name}!`,
		"",
		"Vi har mottatt henvendelsen din og svarer så fort vi kan – ofte innen én virkedag.",
		"",
		"Det du sendte:",
		`Emne: ${subject}`,
		"",
		message,
		"",
		`Haster det? Svar på denne e-posten eller skriv til ${replyToEmail}.`,
		"",
		"--",
		"VisDEG – Din markedsføringsmakker",
		"Hinderveien 5B, Sandefjord",
		"https://visdeg.no",
	].join("\n");
}
