import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { PrivacyContentSection } from "../sections/privacy-content.section";

export function PrivacyPage() {
	return (
		<>
			<PageHero title="Personvern" />
			<Breadcrumbs items={BREADCRUMBS.personvern} />
			<PrivacyContentSection />
		</>
	);
}
