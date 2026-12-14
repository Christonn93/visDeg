import { SERVICE_FAQ } from "@/data/faq";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { ActivityPricesSection } from "../sections/activity-prices.section";
import { CtaSection } from "../sections/cta.section";
import { FaqSection } from "../sections/faq.section";
import { OfferingsPricingSection } from "../sections/offerings-pricing.section";

export function ServicesPage() {
	return (
		<>
			<PageHero
				eyebrow="Tjenester og priser 2027"
				title={
					<>
						Finn måten som passer <span className="text-primary">DEG</span>
					</>
				}
			>
				Hjelp, læring og fellesskap – med tydelige priser og et konkret neste
				steg. Du trenger ikke gjøre alt alene.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.tjenester} />
			<OfferingsPricingSection />
			<ActivityPricesSection />
			<FaqSection
				intro="Korte svar på det folk spør om før de tar kontakt."
				items={SERVICE_FAQ}
			/>
			<CtaSection />
		</>
	);
}
