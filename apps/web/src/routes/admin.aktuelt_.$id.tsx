import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";

import { PostForm } from "@/components/admin/post-form";
import { requireAdminSession } from "@/utils/admin-guard";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/aktuelt_/$id")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: EditPostPage,
});

function EditPostPage() {
	const trpc = useTRPC();
	const { id } = useParams({ from: "/admin/aktuelt_/$id" });
	const { data, error, status } = useQuery(
		trpc.adminContent.posts.byId.queryOptions({ id })
	);

	const isLoading = status === "pending";
	const showNotFound = status === "success" && !data;

	return (
		<div className="mx-auto max-w-3xl px-5 py-16">
			<a
				className="font-semibold text-muted-foreground text-sm hover:text-primary"
				href="/admin/aktuelt"
			>
				← Aktuelt
			</a>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Rediger innlegg
			</h1>

			{isLoading ? (
				<p className="mt-6 text-muted-foreground text-sm">Laster …</p>
			) : null}

			{error ? (
				<div className="mt-6 rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-destructive text-sm">
					{error.message}
				</div>
			) : null}

			{showNotFound ? (
				<p className="mt-6 rounded-xl border border-border bg-card p-6 text-muted-foreground text-sm">
					Fant ikke innlegget.
				</p>
			) : null}

			{data ? <PostForm initial={data} mode="edit" /> : null}
		</div>
	);
}
