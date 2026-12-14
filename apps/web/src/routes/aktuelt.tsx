import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { AktueltPage } from "@/components/pages/aktuelt.page";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/aktuelt")({
	loader: async ({ context }) => {
		await Promise.all([
			context.queryClient.ensureQueryData(
				context.trpc.content.posts.queryOptions({ limit: 9, offset: 0 })
			),
			context.queryClient.ensureQueryData(
				context.trpc.content.social.queryOptions({ limit: 3 })
			),
		]);
	},
	head: () => ({
		...seoHead({
			title: "Aktuelt – tips og nytt fra VisDEG",
			description:
				"Tips, erfaringer og nytt fra markedsføringsmakkerne i Sandefjord. Korte, konkrete artikler du får bruk for.",
			path: "/aktuelt",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.aktuelt)),
	}),
	component: AktueltRoute,
});

function AktueltRoute() {
	const trpc = useTRPC();
	const [pages, setPages] = useState(1);

	const { data } = useQuery(
		trpc.content.posts.queryOptions({ limit: 9 * pages, offset: 0 })
	);
	const { data: social } = useQuery(
		trpc.content.social.queryOptions({ limit: 3 })
	);

	return (
		<AktueltPage
			hasMore={data?.hasMore ?? false}
			onLoadMore={() => setPages((current) => current + 1)}
			posts={data?.items ?? []}
			social={social ?? []}
		/>
	);
}
