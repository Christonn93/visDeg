import { createFileRoute } from "@tanstack/react-router";
import { AboutPage } from "@/components/pages/about.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/om-oss")({
	head: () => ({
		...seoHead({
			title: "Om oss – Anja og Marit i VisDEG",
			description:
				"Vis DEG = Anja + Marit. Møt markedsføringsmakkerduoen i Sandefjord som tror på ærlig kommunikasjon og ekte mennesker.",
			path: "/om-oss",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.omOss)),
	}),
	component: AboutPage,
});
