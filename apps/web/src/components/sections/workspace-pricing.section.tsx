import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import {
	WORKSPACE_DISCOUNT,
	WORKSPACE_DROP_IN,
	WORKSPACE_FIXED,
	WORKSPACE_FLEXIBLE,
	WORKSPACE_NOTE,
} from "@/data/offerings";
import { SectionTitle } from "../section-title";

/**
 * Kontorplassene i Hinderveien 5B. Samme innhold som den eksisterende
 * visdeg.no/lokalene-siden: fast plass, fleksible dager, drop-in, rabatt på
 * arrangementer og en tydelig vei videre til kontakt.
 */
export function WorkspacePricingSection() {
	return (
		<section className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20" id="priser">
			<SectionTitle
				sub="Lei en kontorplass som passer din arbeidshverdag. Du kan komme hver dag, noen dager i uka eller bare når du trenger litt miljøforandring."
				title={
					<>
						Hva passer <span className="text-primary">deg?</span>
					</>
				}
			/>

			<div className="mt-10 grid gap-6 lg:grid-cols-2">
				<article className="flex flex-col rounded-2xl border border-border bg-card p-7">
					<h3 className="font-bold text-2xl text-heading">
						{WORKSPACE_FIXED.name}
					</h3>
					<p className="mt-2 text-muted-foreground text-sm">
						{WORKSPACE_FIXED.detail}
					</p>
					<p className="mt-6 font-bold font-display text-3xl text-heading">
						{WORKSPACE_FIXED.price}
					</p>
					<Link
						className={buttonClass({
							className: "mt-6 w-fit",
							variant: "plum",
						})}
						to="/kontakt"
					>
						Spør om ledig plass
					</Link>
				</article>

				<article className="flex flex-col rounded-2xl border border-border bg-card p-7">
					<h3 className="font-bold text-2xl text-heading">
						Fleksibel kontorplass
					</h3>
					<p className="mt-2 text-muted-foreground text-sm">
						Et sted å jobbe – uten å måtte ha en fast plass hver dag.
					</p>
					<ul className="mt-5 divide-y divide-border border-border border-t border-b">
						{WORKSPACE_FLEXIBLE.map((plan) => (
							<li className="py-3" key={plan.id}>
								<div className="flex items-baseline justify-between gap-4">
									<span className="font-semibold text-heading">
										{plan.name}
									</span>
									<span className="whitespace-nowrap font-semibold text-foreground">
										{plan.price}
									</span>
								</div>
								<p className="mt-0.5 text-muted-foreground text-sm">
									{plan.detail}
								</p>
							</li>
						))}
					</ul>
				</article>

				<article className="flex flex-col rounded-2xl border border-border bg-card p-7 lg:col-span-2">
					<div className="flex flex-wrap items-start justify-between gap-4">
						<div>
							<h3 className="font-bold text-2xl text-heading">
								{WORKSPACE_DROP_IN.name}
							</h3>
							<p className="mt-2 text-muted-foreground text-sm">
								{WORKSPACE_DROP_IN.detail}
							</p>
						</div>
						<p className="font-bold font-display text-2xl text-heading">
							{WORKSPACE_DROP_IN.price}
						</p>
					</div>
				</article>
			</div>

			<p className="mt-8 rounded-xl bg-accent/60 px-4 py-3 text-center text-muted-foreground text-sm">
				{WORKSPACE_DISCOUNT}
			</p>
			<p className="mt-4 text-center text-muted-foreground text-xs">
				{WORKSPACE_NOTE}
			</p>
		</section>
	);
}
