import { Heading, Text } from "@react-email/components";
import type { ReactElement } from "react";
import { EmailButton } from "../components/button";
import { EmailLayout } from "../components/layout";

export interface WelcomeEmailProps {
	loginUrl: string;
	name: string;
}

export function WelcomeEmail({
	name,
	loginUrl,
}: WelcomeEmailProps): ReactElement {
	return (
		<EmailLayout preview={`Welcome to Acme, ${name}`}>
			<Heading style={{ fontSize: "22px", margin: "0 0 16px" }}>
				Welcome, {name}!
			</Heading>
			<Text style={{ fontSize: "14px", lineHeight: "22px", color: "#333" }}>
				Thanks for signing up. Click below to log in and get started.
			</Text>
			<EmailButton href={loginUrl}>Log in</EmailButton>
		</EmailLayout>
	);
}
