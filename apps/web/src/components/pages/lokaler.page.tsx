import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { CtaSection } from "../sections/cta.section";
import {
	WorkspaceIntroSection,
	WorkspaceVisitSection,
} from "../sections/workspace-intro.section";
import { WorkspacePricingSection } from "../sections/workspace-pricing.section";
import { WorkspaceVenuesSection } from "../sections/workspace-venues.section";

/**
 * Lokalene i Hinderveien 5b (Pindsle, Sandefjord). Egen side etter ønske fra
 * kunden; den gamle /lokalene/ peker nå hit i stedet for til forsiden.
 */
export function LokalerPage() {
	return (
		<>
			<PageHero
				eyebrow="Lokalene"
				title={
					<>
						Velkommen inn til oss i{" "}
						<span className="text-primary">Hinderveien 5b</span>
					</>
				}
			>
				Kontorplass, coworking, arrangementer og en møteplass for deg som driver
				for deg selv – eller bare ønsker å bli en del av et hyggelig
				arbeidsmiljø.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.lokalene} />

			<WorkspaceIntroSection />
			<WorkspacePricingSection />
			<WorkspaceVenuesSection />
			<WorkspaceVisitSection />
			<CtaSection />
		</>
	);
}
