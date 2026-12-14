import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { MethodStepsSection } from "../sections/method-steps.section";

export function MethodPage() {
	return (
		<>
			<PageHero
				eyebrow="VisDEG-metoden"
				title={
					<>
						Markedsføring blir enklere når du gjør ting i{" "}
						<span className="text-gradient-brand">riktig rekkefølge.</span>
					</>
				}
			>
				Vi har utviklet VisDEG-metoden for å hjelpe kundene våre å spare tid og
				frustrasjon.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.metoden} />
			<MethodStepsSection />
		</>
	);
}
