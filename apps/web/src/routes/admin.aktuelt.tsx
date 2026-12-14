import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, Link } from "@tanstack/react-router";
import { categoryLabel } from "@visDeg/api/content/constants";
import { Badge } from "@visDeg/ui/components/badge";
import { Button, buttonClass } from "@visDeg/ui/components/button";
import { Plus } from "lucide-react";
import { toast } from "sonner";

import { requireAdminSession } from "@/utils/admin-guard";
import { formatLongDate } from "@/utils/event-date";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/aktuelt")({
	ssr: false,
	beforeLoad: requireAdminSession,
	component: AdminPostsPage,
});

function AdminPostsPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();

	const {
		data: posts,
		error,
		status,
	} = useQuery(trpc.adminContent.posts.listAll.queryOptions());
	const isLoading = status === "pending";

	const remove = useMutation(
		trpc.adminContent.posts.remove.mutationOptions({
			onSuccess: async () => {
				await queryClient.invalidateQueries(trpc.adminContent.pathFilter());
				await queryClient.invalidateQueries(trpc.content.pathFilter());
				toast.success("Innlegget er slettet");
			},
			onError: (mutationError) => toast.error(mutationError.message),
		})
	);

	return (
		<div className="mx-auto max-w-6xl px-5 py-16">
			<div className="flex flex-wrap items-end justify-between gap-4">
				<div>
					<a
						className="font-semibold text-muted-foreground text-sm hover:text-primary"
						href="/admin"
					>
						← Administrasjon
					</a>
					<h1 className="mt-2 font-bold font-display text-3xl text-heading">
						Aktuelt
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Publiserte innlegg vises på /aktuelt og på forsiden.
					</p>
				</div>
				<a className={buttonClass({ size: "lg" })} href="/admin/aktuelt/ny">
					<Plus aria-hidden="true" className="h-4 w-4" />
					Nytt innlegg
				</a>
			</div>

			{isLoading ? (
				<p className="mt-10 text-muted-foreground text-sm">Laster …</p>
			) : null}

			{error ? (
				<div className="mt-10 rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-destructive text-sm">
					{error.message}
				</div>
			) : null}

			{!(isLoading || error) && posts?.length === 0 ? (
				<p className="mt-10 rounded-xl border border-border bg-card p-6 text-muted-foreground text-sm">
					Ingen innlegg ennå. Start med å skrive et utkast.
				</p>
			) : null}

			{posts && posts.length > 0 && (
				<div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
					<table className="w-full text-left text-sm">
						<thead className="border-border border-b text-muted-foreground text-xs uppercase tracking-[0.12em]">
							<tr>
								<th className="px-4 py-3" scope="col">
									Tittel
								</th>
								<th className="px-4 py-3" scope="col">
									Kategori
								</th>
								<th className="px-4 py-3" scope="col">
									Publisert
								</th>
								<th className="px-4 py-3" scope="col">
									Status
								</th>
								<th className="px-4 py-3 text-right" scope="col">
									Handling
								</th>
							</tr>
						</thead>
						<tbody>
							{posts.map((post) => (
								<tr
									className="border-border border-b last:border-b-0"
									key={post.id}
								>
									<td className="px-4 py-3">
										<a
											className="font-medium text-foreground hover:text-primary"
											href={`/admin/aktuelt/${post.id}`}
										>
											{post.title}
										</a>
										<p className="text-muted-foreground text-xs">
											/{post.slug}
										</p>
									</td>
									<td className="px-4 py-3 text-muted-foreground">
										{categoryLabel(post.category)}
									</td>
									<td className="px-4 py-3 text-muted-foreground">
										{post.publishedAt ? (
											<span className="first-letter:uppercase">
												{formatLongDate(post.publishedAt)}
											</span>
										) : (
											"—"
										)}
									</td>
									<td className="px-4 py-3">
										<Badge variant={post.publishedAt ? "secondary" : "outline"}>
											{post.publishedAt ? "Publisert" : "Utkast"}
										</Badge>
									</td>
									<td className="px-4 py-3">
										<div className="flex justify-end gap-2">
											<a
												className={buttonClass({
													size: "sm",
													variant: "ghostline",
												})}
												href={`/admin/aktuelt/${post.id}`}
											>
												Rediger
											</a>
											{post.publishedAt ? (
												<Link
													className={buttonClass({
														size: "sm",
														variant: "ghostline",
													})}
													params={{ slug: post.slug }}
													to="/aktuelt/$slug"
												>
													Se
												</Link>
											) : null}
											<Button
												onClick={() => {
													if (
														window.confirm(`Slette «${post.title}» permanent?`)
													) {
														remove.mutate({ id: post.id });
													}
												}}
												size="sm"
												variant="destructive"
											>
												Slett
											</Button>
										</div>
									</td>
								</tr>
							))}
						</tbody>
					</table>
				</div>
			)}
		</div>
	);
}
