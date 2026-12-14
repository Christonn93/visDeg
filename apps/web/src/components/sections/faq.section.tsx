import type { FaqItem } from "@/lib/structured-data";

interface FaqSectionProps {
	id?: string;
	intro?: string;
	items: readonly FaqItem[];
	title?: string;
}

/**
 * Spørsmål og svar som alltid er synlige i HTML – ikke bak en accordion.
 * Det gir best utgangspunkt for både skjermlesere og AI-svar.
 */
export function FaqSection({
	items,
	title = "Spørsmål og svar",
	intro,
	id = "faq",
}: FaqSectionProps) {
	return (
		<section
			aria-labelledby={`${id}-heading`}
			className="border-border border-t"
			id={id}
		>
			<div className="mx-auto max-w-4xl px-5 py-20">
				<h2
					className="font-bold font-display text-2xl text-heading md:text-3xl"
					id={`${id}-heading`}
				>
					{title}
				</h2>
				{intro ? (
					<p className="mt-3 max-w-2xl text-muted-foreground">{intro}</p>
				) : null}

				<dl className="mt-10 divide-y divide-border">
					{items.map((item) => (
						<div className="py-6 first:pt-0" key={item.question}>
							<dt className="font-bold font-display text-heading text-lg">
								{item.question}
							</dt>
							<dd className="mt-2 text-muted-foreground">{item.answer}</dd>
						</div>
					))}
				</dl>
			</div>
		</section>
	);
}
