import { Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { ACTIVITY_PRICES, PRICING_YEAR } from "@/data/offerings";
import { SectionTitle } from "../section-title";

export function ActivityPricesSection() {
	return (
		<section className="mx-auto max-w-5xl px-5 pb-24">
			<SectionTitle
				sub={`Enkeltaktiviteter du kan bli med på eller bestille – med priser for ${PRICING_YEAR}.`}
				title={
					<>
						Aktiviteter og <span className="text-primary">produksjon</span>
					</>
				}
			/>

			<div className="overflow-hidden rounded-2xl border border-border bg-card">
				{ACTIVITY_PRICES.map((activity) => (
					<div
						className="flex flex-col gap-4 border-border border-b p-6 last:border-b-0 md:flex-row md:items-center md:justify-between"
						key={activity.id}
					>
						<div className="max-w-xl">
							<h3 className="font-bold font-display text-heading text-lg">
								{activity.name}
							</h3>
							<p className="mt-1 text-muted-foreground text-sm">
								{activity.description}
							</p>
						</div>

						<div className="flex shrink-0 flex-col items-start gap-1 md:items-end">
							<p className="font-bold font-display text-heading text-xl">
								{activity.price}
							</p>
							<p className="text-muted-foreground text-xs">
								{activity.priceNote}
							</p>
							<Link
								className="mt-1 inline-flex items-center gap-1 font-semibold text-primary text-sm hover:underline"
								to={activity.cta.to}
							>
								{activity.cta.label}
								<ArrowRight aria-hidden="true" className="h-4 w-4" />
							</Link>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
