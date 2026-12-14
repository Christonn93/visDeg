import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/components/pages/home.page";
import { seoHead } from "@/lib/seo";
import { pageStructuredData } from "@/lib/structured-data";

export const Route = createFileRoute("/")({
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient.ensureQueryData(
				context.trpc.event.upcoming.queryOptions({ limit: 3 })
			),
			context.queryClient.ensureQueryData(
				context.trpc.content.latestPosts.queryOptions({ limit: 3 })
			),
			context.queryClient.ensureQueryData(
				context.trpc.content.stories.queryOptions()
			),
		]);
	},
	head: () => ({
		...seoHead({
			title: "VisDEG – Din markedsføringsmakker i Sandefjord",
			description:
				"Hjelp, læring og fellesskap for gründere og små bedrifter i Sandefjord. Med oss som markedsføringsmakker får du mer tid til det du brenner for.",
			path: "/",
		}),
		scripts: pageStructuredData(),
	}),
	component: HomePage,
});
