import { createFileRoute } from "@tanstack/react-router";
import { LokalerPage } from "@/components/pages/lokaler.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/lokalene")({
	head: () => ({
		...seoHead({
			title: "Lokalene – kontorplass og møterom i Hinderveien 5b",
			description:
				"Kontorplass, fleksible plasser og drop-in i Hinderveien 5b på Pindsle i Sandefjord. Møterom og lokaler til arrangementer – du trenger ikke være kunde for å bruke miljøet.",
			path: "/lokalene",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.lokalene)),
	}),
	component: LokalerPage,
});
