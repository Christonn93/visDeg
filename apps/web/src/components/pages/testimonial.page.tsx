import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { TestimonialForm } from "../forms/testimonial.form";
import { PageHero } from "../page-hero";

export function TestimonialPage() {
	return (
		<>
			<PageHero
				eyebrow="Kundehistorie"
				title={
					<>
						Fortell oss hvordan det <span className="text-primary">gikk</span>
					</>
				}
			>
				Har du jobbet med oss? Vi vil gjerne høre hvordan det var – både det som
				fungerte og det som ikke gjorde det.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.delHistorie} />

			<div className="mx-auto max-w-3xl px-5 py-16">
				<div className="space-y-4 text-muted-foreground">
					<p>
						Historiene dine hjelper andre gründere å se hva som er mulig – og de
						hjelper oss å bli bedre.
					</p>
					<p>
						Vi publiserer ingenting uten at du har sagt ja, og ingenting går
						live før vi har lest gjennom. Du kan når som helst be oss fjerne det
						igjen.
					</p>
				</div>

				<div className="mt-10 rounded-2xl border border-border bg-card p-6 md:p-8">
					<h2 className="font-bold font-display text-heading text-xl">
						Send inn din historie
					</h2>
					<p className="mt-2 text-muted-foreground text-sm">
						Feltene merket med * er påkrevd.
					</p>
					<div className="mt-6">
						<TestimonialForm />
					</div>
				</div>
			</div>
		</>
	);
}
