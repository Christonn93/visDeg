import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { StorySection } from "../sections/story.section";
import { TeamSection } from "../sections/team.section";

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
			<div className="mx-auto max-w-6xl px-5 pt-10">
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
			<TeamSection />
			<StorySection />
		</>
	);
}
