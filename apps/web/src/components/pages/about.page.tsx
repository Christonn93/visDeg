import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { AboutPerspectivesSection } from "../sections/about-perspectives.section";
import { AboutStorySection } from "../sections/about-story.section";
import { AboutValuesSection } from "../sections/about-values.section";
import { CtaSection } from "../sections/cta.section";
import { MethodStepsSection } from "../sections/method-steps.section";
import { TeamSection } from "../sections/team.section";
import { TestimonialsSection } from "../sections/testimonials.section";

/**
 * Om oss, i den rekkefølgen kunden møter oss:
 *
 * 1. Historien – hvorfor VisDEG finnes
 * 2. Menneske – Anja og Marit, og de to perspektivene
 * 3. Metoden – SIKKER, KLAR, GJØR, VOKS (flyttet hit fra egen side)
 * 4. Verdiene – markedsføring trenger ikke være så høytidelig
 * 5. Det kundene sier, og en invitasjon til å ta kontakt
 */
export function AboutPage() {
	return (
		<>
			<PageHero
				eyebrow="Om oss"
				title={
					<>
						Vis <span className="text-primary">DEG</span> = Anja{" "}
						<span className="text-primary">+</span> Marit
					</>
				}
			>
				En markedsføringsmakkerduo som tror på ærlig kommunikasjon og ekte
				mennesker.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.omOss} />

			<AboutStorySection />
			<TeamSection />
			<AboutPerspectivesSection />
			<MethodStepsSection id="metoden" />

			<div className="mx-auto max-w-6xl px-5 pb-8">
				<div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border bg-muted/40 p-6">
					<p className="text-muted-foreground text-sm">
						Har du jobbet med oss? Vi vil gjerne høre hvordan det gikk.
					</p>
					<a
						className="font-semibold text-primary hover:underline"
						href="/del-din-historie"
					>
						Del din historie
					</a>
				</div>
			</div>

			<AboutValuesSection />
			<TestimonialsSection />
			<CtaSection />
		</>
	);
}
