import { OFFERINGS, PRICING_DISCLAIMER, PRICING_YEAR } from "@/data/offerings";
import { decorationFor } from "../card/card-decoration";
import { OfferingCard } from "../card/offering-card";
import { SectionTitle } from "../section-title";

export function OfferingsPricingSection() {
	return (
		<section className="mx-auto max-w-6xl px-5 py-20" id="priser">
			<SectionTitle
				sub={`Hjelp, læring, fellesskap og lokaler – med priser for ${PRICING_YEAR} og et tydelig neste steg.`}
				title={
					<>
						Våre <span className="text-primary">tilbud</span>
					</>
				}
			/>

			<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
				{OFFERINGS.map((offering, index) => (
					<OfferingCard
						decoration={decorationFor(index)}
						key={offering.id}
						offering={offering}
					/>
				))}
			</div>

			<p className="mt-8 text-center text-muted-foreground text-xs">
				{PRICING_DISCLAIMER}
			</p>

			<div className="mx-auto mt-10 max-w-3xl rounded-2xl border border-border bg-muted/40 p-6 text-center text-muted-foreground text-sm">
				<strong className="text-foreground">SIKKER, KLAR, GJØR og VOKS</strong>{" "}
				er stegene i VisDEG-metoden, ikke egne tjenester. Tilbudene over er
				måtene vi jobber sammen på.
			</div>
		</section>
	);
}
