import type { ReactElement, ReactNode } from "react";

export interface EmailDetailProps {
	children: ReactNode;
	label: string;
}

export function EmailDetail({
	label,
	children,
}: EmailDetailProps): ReactElement {
	return (
		<>
			<p
				style={{
					color: "#6B6472",
					fontSize: "11px",
					fontWeight: 700,
					letterSpacing: "0.08em",
					margin: "0 0 2px",
					textTransform: "uppercase",
				}}
			>
				{label}
			</p>
			<p
				style={{
					color: "#2F2F36",
					fontSize: "15px",
					lineHeight: "22px",
					margin: "0 0 14px",
				}}
			>
				{children}
			</p>
		</>
	);
}
