import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	categoryLabel,
	EVENT_STATUS_LABELS,
	type EventStatusId,
	formatLabel,
} from "@visDeg/api/calendar/constants";
import { Badge } from "@visDeg/ui/components/badge";
import { Button, buttonClass } from "@visDeg/ui/components/button";
import { ArrowLeft, Plus } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { requireAdminSession } from "@/utils/admin-guard";
import { formatLongDate, formatTimeRange } from "@/utils/event-date";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/arrangementer")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: AdminEventsPage,
});

function statusBadgeVariant(
	status: EventStatusId
): "secondary" | "destructive" | "outline" {
	if (status === "published") {
		return "secondary";
	}
	if (status === "cancelled") {
		return "destructive";
	}
	return "outline";
}

function AdminEventsPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [search, setSearch] = useState("");

	const {
		data: events,
		error,
		status,
	} = useQuery(trpc.adminEvent.listAll.queryOptions({ limit: 200 }));
	const isLoading = status === "pending";

	const invalidate = () =>
		queryClient.invalidateQueries(trpc.adminEvent.pathFilter());

	const setStatus = useMutation(
		trpc.adminEvent.setStatus.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				toast.success("Status oppdatert");
			},
			onError: (mutationError) => toast.error(mutationError.message),
		})
	);

	const remove = useMutation(
		trpc.adminEvent.remove.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				toast.success("Arrangementet er slettet");
			},
			onError: (mutationError) => toast.error(mutationError.message),
		})
	);

	const filtered = (events ?? []).filter((item) =>
		item.title.toLowerCase().includes(search.trim().toLowerCase())
	);

	return (
		<div className="mx-auto max-w-6xl px-5 py-16">
			<div className="flex flex-wrap items-center justify-between gap-4">
				<div>
					<a
						className="inline-flex items-center gap-2 font-semibold text-muted-foreground text-sm hover:text-primary"
						href="/"
					>
						<ArrowLeft aria-hidden="true" className="h-4 w-4" />
						Til nettsiden
					</a>
					<h1 className="mt-3 font-bold font-display text-3xl text-heading">
						Arrangementer
					</h1>
					<p className="mt-1 text-muted-foreground text-sm">
						Alt som publiseres her vises i kalenderen på nettsiden.
					</p>
				</div>
				<a
					className={buttonClass({ size: "lg" })}
					href="/admin/arrangementer/ny"
				>
					<Plus aria-hidden="true" className="h-4 w-4" />
					Nytt arrangement
				</a>
			</div>

			<div className="mt-8">
				<label className="font-medium text-foreground text-sm" htmlFor="search">
					Søk
				</label>
				<input
					className="mt-2 w-full rounded-lg border border-border bg-card px-4 py-2 text-foreground text-sm"
					id="search"
					onChange={(changeEvent) => setSearch(changeEvent.target.value)}
					placeholder="Søk på tittel"
					type="search"
					value={search}
				/>
			</div>

			{isLoading ? (
				<p className="mt-10 text-muted-foreground text-sm">Laster …</p>
			) : null}

			{error ? (
				<div className="mt-10 rounded-xl border border-destructive/40 bg-destructive/10 p-6 text-destructive text-sm">
					{error.message}
				</div>
			) : null}

			{!(isLoading || error) && filtered.length === 0 ? (
				<p className="mt-10 rounded-xl border border-border bg-card p-6 text-muted-foreground text-sm">
					Ingen arrangementer ennå.
				</p>
			) : null}

			{filtered.length > 0 ? (
				<div className="mt-8 overflow-x-auto rounded-2xl border border-border bg-card">
					<table className="w-full text-left text-sm">
						<thead className="border-border border-b text-muted-foreground text-xs uppercase tracking-[0.12em]">
							<tr>
								<th className="px-4 py-3" scope="col">
									Tittel
								</th>
								<th className="px-4 py-3" scope="col">
									Når
								</th>
								<th className="px-4 py-3" scope="col">
									Type
								</th>
								<th className="px-4 py-3" scope="col">
									Status
								</th>
								<th className="px-4 py-3 text-right">Handling</th>
							</tr>
						</thead>
						<tbody>
							{filtered.map((item) => (
								<tr
									className="border-border border-b last:border-b-0"
									key={item.id}
								>
									<td className="px-4 py-3">
										<span className="font-medium text-foreground">
											{item.title}
										</span>
										{item.seriesId ? (
											<span className="ml-2 text-muted-foreground text-xs">
												serie
											</span>
										) : null}
									</td>
									<td className="px-4 py-3 text-muted-foreground">
										<span className="first-letter:uppercase">
											{formatLongDate(item.startAt)}
										</span>
										<br />
										<span className="text-xs">
											{formatTimeRange(item.startAt, item.endAt, item.allDay)}
										</span>
									</td>
									<td className="px-4 py-3 text-muted-foreground">
										{categoryLabel(item.category)} · {formatLabel(item.format)}
									</td>
									<td className="px-4 py-3">
										<Badge variant={statusBadgeVariant(item.status)}>
											{EVENT_STATUS_LABELS[item.status]}
										</Badge>
									</td>
									<td className="px-4 py-3">
										<div className="flex justify-end gap-2">
											<a
												className={buttonClass({
													size: "sm",
													variant: "ghostline",
												})}
												href={`/admin/arrangementer/${item.id}`}
											>
												Rediger
											</a>
											{item.status !== "published" && (
												<Button
													onClick={() =>
														setStatus.mutate({
															id: item.id,
															status: "published",
														})
													}
													size="sm"
													variant="turquoise"
												>
													Publiser
												</Button>
											)}
											{item.status === "published" && (
												<Button
													onClick={() =>
														setStatus.mutate({
															id: item.id,
															status: "cancelled",
														})
													}
													size="sm"
													variant="outline"
												>
													Avlys
												</Button>
											)}
											<Button
												onClick={() => {
													if (
														window.confirm(`Slette «${item.title}» permanent?`)
													) {
														remove.mutate({ id: item.id });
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
			) : null}
		</div>
	);
}
