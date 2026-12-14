import { createFileRoute } from "@tanstack/react-router";
import { TestimonialPage } from "@/components/pages/testimonial.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/del-din-historie")({
	head: () => ({
		...seoHead({
			title: "Del din historie – VisDEG",
			description:
				"Har du jobbet med VisDEG? Fortell oss hvordan det gikk. Vi publiserer ingenting før du har sagt ja.",
			path: "/del-din-historie",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.delHistorie)),
	}),
	component: TestimonialPage,
});
