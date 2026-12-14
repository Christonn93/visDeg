import { createFileRoute } from "@tanstack/react-router";
import { ContactPage } from "@/components/pages/contact.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/kontakt")({
	head: () => ({
		...seoHead({
			title: "Kontakt oss – VisDEG i Sandefjord",
			description:
				"Ta kontakt med VisDEG for sparring, foto, innhold, kurs eller lokaler i Sandefjord. Vi svarer ofte innen én virkedag.",
			path: "/kontakt",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.kontakt)),
	}),
	component: ContactPage,
});
