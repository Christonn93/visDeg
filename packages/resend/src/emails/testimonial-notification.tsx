import { Heading, Link, Text } from "@react-email/components";
import type { ReactElement } from "react";
import {
	EmailButton,
	EmailDetail,
	EmailLayout,
	emailTheme,
} from "../components";

export interface TestimonialNotificationProps {
	company: string | null;
	email: string | null;
	name: string;
	quote: string;
	receivedAt: string;
	reviewUrl: string;
}

/**
 * Varsel til redaktørene når en kunde har sendt inn en historie.
 * Historien er ikke publisert før noen godkjenner den i admin.
 */
export function TestimonialNotificationEmail({
	name,
	company,
	email,
	quote,
	receivedAt,
	reviewUrl,
}: TestimonialNotificationProps): ReactElement {
	return (
		<EmailLayout preview={`Ny kundehistorie fra ${name} – til godkjenning`}>
			<Heading style={{ ...emailTheme.heading, fontSize: "20px" }}>
				Ny kundehistorie til godkjenning
			</Heading>

			<Text style={emailTheme.text}>
				Denne er ikke publisert. Godkjenn eller avvis den i admin.
			</Text>

			<EmailDetail label="Navn">{name}</EmailDetail>
			{company ? <EmailDetail label="Bedrift">{company}</EmailDetail> : null}
			{email ? (
				<EmailDetail label="E-post">
					<Link href={`mailto:${email}`} style={{ color: emailTheme.plum }}>
						{email}
					</Link>
				</EmailDetail>
			) : null}
			<EmailDetail label="Mottatt">{receivedAt}</EmailDetail>

			<p style={{ ...emailTheme.label, marginTop: "20px" }}>Sitat</p>
			<div style={emailTheme.panel}>
				<Text style={{ ...emailTheme.text, margin: 0, whiteSpace: "pre-wrap" }}>
					{quote}
				</Text>
			</div>

			<EmailButton href={reviewUrl}>Til godkjenning</EmailButton>
		</EmailLayout>
	);
}

export function testimonialNotificationText({
	name,
	company,
	email,
	quote,
	receivedAt,
}: Omit<TestimonialNotificationProps, "reviewUrl">): string {
	return [
		"Ny kundehistorie til godkjenning",
		"",
		`Navn: ${name}`,
		company ? `Bedrift: ${company}` : null,
		email ? `E-post: ${email}` : null,
		`Mottatt: ${receivedAt}`,
		"",
		quote,
		"",
		"--",
		"Godkjenn eller avvis i /admin/fortellinger. Ingenting er publisert ennå.",
	]
		.filter((line): line is string => line !== null)
		.join("\n");
}
