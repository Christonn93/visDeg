import { useQuery } from "@tanstack/react-query";
import { createFileRoute, useParams } from "@tanstack/react-router";

import { EventForm } from "@/components/admin/event-form";
import { requireAdminSession } from "@/utils/admin-guard";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/arrangementer_/$id")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: EditEventPage,
});

function EditEventPage() {
	const trpc = useTRPC();
	const { id } = useParams({ from: "/admin/arrangementer_/$id" });
	const { data, error, status } = useQuery(
		trpc.adminEvent.byId.queryOptions({ id })
	);

	const isLoading = status === "pending";
	const showNotFound = status === "success" && !data;

	return (
		<div className="mx-auto max-w-3xl px-5 py-16">
			<h1 className="font-bold font-display text-3xl text-heading">
				Rediger arrangement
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
					Fant ikke arrangementet.
				</p>
			) : null}

			{data ? <EventForm initial={data} mode="edit" /> : null}
		</div>
	);
}
