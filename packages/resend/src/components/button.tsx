import { Button as BaseButton } from "@react-email/components";
import type { ReactElement, ReactNode } from "react";

export interface EmailButtonProps {
	children: ReactNode;
	href: string;
	variant?: "primary" | "secondary";
}

const base = {
	borderRadius: "8px",
	display: "inline-block",
	fontFamily:
		"'Nunito Sans', -apple-system, 'Segoe UI', Helvetica, Arial, sans-serif",
	fontSize: "15px",
	fontWeight: 600,
	padding: "14px 24px",
	textAlign: "center" as const,
	textDecoration: "none",
};

const variants = {
	// Plomme = hovedknapp, turkis = energi med mørk tekst (jf. brandguiden).
	primary: { ...base, backgroundColor: "#431B50", color: "#FFFFFF" },
	secondary: {
		...base,
		backgroundColor: "#FFFFFF",
		border: "1px solid #CBEFF1",
		color: "#431B50",
	},
};

export function EmailButton({
	href,
	children,
	variant = "primary",
}: EmailButtonProps): ReactElement {
	return (
		<BaseButton href={href} style={variants[variant]}>
			{children}
		</BaseButton>
	);
}
