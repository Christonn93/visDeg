import { createFileRoute } from "@tanstack/react-router";
import { PrivacyPage } from "@/components/pages/privacy.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/personvern")({
	head: () => ({
		...seoHead({
			title: "Personvern – VisDEG",
			description:
				"Slik behandler VisDEG personopplysninger når du bruker kontaktskjemaet, nettsiden eller er kunde hos oss.",
			path: "/personvern",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.personvern)),
	}),
	component: PrivacyPage,
});
