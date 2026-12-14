import { createFileRoute } from "@tanstack/react-router";
import { CookiesPage } from "@/components/pages/cookies.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/cookies")({
	head: () => ({
		...seoHead({
			title: "Cookies og samtykke – VisDEG",
			description:
				"Se hvilke informasjonskapsler visdeg.no bruker, hvorfor, hvor lenge de varer – og endre samtykket ditt.",
			path: "/cookies",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.cookies)),
	}),
	component: CookiesPage,
});
