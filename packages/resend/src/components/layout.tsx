import {
	Body,
	Container,
	Head,
	Hr,
	Html,
	Link,
	Preview,
	Section,
	Text,
} from "@react-email/components";
import type { ReactElement, ReactNode } from "react";

export interface EmailLayoutProps {
	children: ReactNode;
	footer?: ReactNode;
	preview: string;
}

const BRAND_PLUM = "#431B50";
const BRAND_TURQUOISE = "#00ACB8";
const BRAND_OFFWHITE = "#F8F7FC";
const BRAND_COAL = "#2F2F36";
const BRAND_MUTED = "#6B6472";

const bodyStyle = {
	backgroundColor: BRAND_OFFWHITE,
	fontFamily:
		"'Nunito Sans', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
	margin: 0,
	padding: "32px 16px",
};

const containerStyle = {
	backgroundColor: "#FFFFFF",
	borderTop: `4px solid ${BRAND_TURQUOISE}`,
	borderRadius: "12px",
	margin: "0 auto",
	maxWidth: "560px",
	padding: "32px",
};

const wordmarkStyle = {
	color: BRAND_PLUM,
	fontFamily:
		"'Manrope', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
	fontSize: "20px",
	fontWeight: 700,
	letterSpacing: "-0.01em",
	margin: 0,
	textDecoration: "none",
};

const footerTextStyle = {
	color: BRAND_MUTED,
	fontSize: "12px",
	lineHeight: "18px",
	margin: "0 0 4px",
};

const footerLinkStyle = {
	color: BRAND_PLUM,
	fontSize: "12px",
	textDecoration: "underline",
};

export function EmailLayout({
	preview,
	children,
	footer,
}: EmailLayoutProps): ReactElement {
	return (
		<Html lang="nb">
			<Head />
			<Preview>{preview}</Preview>
			<Body style={bodyStyle}>
				<Container style={containerStyle}>
					<Section style={{ marginBottom: "24px" }}>
						<Link href="https://visdeg.no" style={wordmarkStyle}>
							vis<strong style={{ color: BRAND_TURQUOISE }}>DEG</strong>
						</Link>
					</Section>

					<Section>{children}</Section>

					<Hr style={{ borderColor: "#E7E3EE", margin: "28px 0 16px" }} />

					<Section>
						{footer ?? (
							<>
								<Text style={footerTextStyle}>
									VisDEG – Din markedsføringsmakker
								</Text>
								<Text style={footerTextStyle}>
									Hinderveien 5B, Sandefjord ·{" "}
									<Link href="https://visdeg.no" style={footerLinkStyle}>
										visdeg.no
									</Link>
								</Text>
								<Text style={{ ...footerTextStyle, color: BRAND_COAL }}>
									Hjelp · Læring · Fellesskap
								</Text>
							</>
						)}
					</Section>
				</Container>
			</Body>
		</Html>
	);
}

export const emailTheme = {
	plum: BRAND_PLUM,
	turquoise: BRAND_TURQUOISE,
	offwhite: BRAND_OFFWHITE,
	coal: BRAND_COAL,
	muted: BRAND_MUTED,
	heading: {
		color: BRAND_PLUM,
		fontFamily:
			"'Manrope', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
		fontSize: "22px",
		fontWeight: 700,
		lineHeight: "30px",
		margin: "0 0 16px",
	},
	text: {
		color: BRAND_COAL,
		fontSize: "15px",
		lineHeight: "24px",
		margin: "0 0 16px",
	},
	mutedText: {
		color: BRAND_MUTED,
		fontSize: "13px",
		lineHeight: "20px",
		margin: "0 0 12px",
	},
	panel: {
		backgroundColor: BRAND_OFFWHITE,
		borderLeft: `3px solid ${BRAND_TURQUOISE}`,
		borderRadius: "8px",
		padding: "16px 18px",
		margin: "0 0 20px",
	},
	label: {
		color: BRAND_MUTED,
		fontSize: "11px",
		fontWeight: 700,
		letterSpacing: "0.08em",
		margin: "0 0 2px",
		textTransform: "uppercase" as const,
	},
	value: {
		color: BRAND_COAL,
		fontSize: "15px",
		lineHeight: "22px",
		margin: "0 0 14px",
	},
} as const;
