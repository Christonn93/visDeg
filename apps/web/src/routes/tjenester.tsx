import { createFileRoute } from "@tanstack/react-router";
import { ServicesPage } from "@/components/pages/service.page";
import { SERVICE_FAQ } from "@/data/faq";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import {
	breadcrumbList,
	faqPage,
	pageStructuredData,
} from "@/lib/structured-data";

export const Route = createFileRoute("/tjenester")({
	head: () => ({
		...seoHead({
			title: "Tjenester og priser 2027 – VisDEG",
			description:
				"Hjelp, læring, fellesskap og lokaler i Sandefjord. Se hva Starthjelpen, VIP-dag, VIP-makker, Makkerklubben, Makkerbasen og Makkeriet koster – og hva neste steg er.",
			path: "/tjenester",
		}),
		scripts: pageStructuredData(
			breadcrumbList(BREADCRUMBS.tjenester),
			faqPage(SERVICE_FAQ)
		),
	}),
	component: ServicesPage,
});
