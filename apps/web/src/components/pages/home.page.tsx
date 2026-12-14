import { AktueltSection } from "../sections/aktuelt.section";
import { CommunitySection } from "../sections/community.section";
import { CtaSection } from "../sections/cta.section";
import { EntrancesSection } from "../sections/entrances.section";
import { EventsPreviewSection } from "../sections/events-preview.section";
import { HeroSection } from "../sections/hero.section";
import { TestimonialsSection } from "../sections/testimonials.section";

export function HomePage() {
	return (
		<>
			<HeroSection />
			<EntrancesSection />
			<AktueltSection />
			<EventsPreviewSection />
			<CommunitySection />
			<TestimonialsSection />
			<CtaSection />
		</>
	);
}
