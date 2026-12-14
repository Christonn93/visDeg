import type { ReactNode } from "react";

export function SectionTitle({
	title,
	sub,
}: {
	title: ReactNode;
	sub?: string;
}) {
	return (
		<div className="mx-auto mb-12 max-w-2xl text-center">
			<h2 className="font-bold text-3xl text-heading md:text-4xl">{title}</h2>
			{sub ? <p className="mt-4 text-muted-foreground">{sub}</p> : null}
		</div>
	);
}
