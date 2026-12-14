import { createFileRoute } from "@tanstack/react-router";
import { MethodPage } from "@/components/pages/method.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/metoden")({
	head: () => ({
		...seoHead({
			title: "VisDEG-metoden – SIKKER, KLAR, GJØR, VOKS",
			description:
				"Markedsføring blir enklere når du gjør ting i riktig rekkefølge. Se de fire stegene i VisDEG-metoden: SIKKER, KLAR, GJØR og VOKS.",
			path: "/metoden",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.metoden)),
	}),
	component: MethodPage,
});
