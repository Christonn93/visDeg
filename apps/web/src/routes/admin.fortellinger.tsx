import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@visDeg/ui/components/button";
import { useState } from "react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/admin/image-upload";
import { requireAdminSession } from "@/utils/admin-guard";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/fortellinger")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
	component: AdminStoriesPage,
});

const fieldClass =
	"mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm";

const emptyForm = {
	name: "",
	company: "",
	quote: "",
	imageUrl: null as string | null,
	status: "published" as "draft" | "published",
	sortOrder: 0,
};

function AdminStoriesPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [form, setForm] = useState(emptyForm);
	const [editingId, setEditingId] = useState<string | null>(null);

	const { data: stories, status } = useQuery(
		trpc.adminContent.stories.listAll.queryOptions()
	);

	const isLoading = status === "pending";
	const pending = (stories ?? []).filter(
		(item) => item.status === "draft" && item.source === "customer"
	);

	const invalidate = async () => {
		await queryClient.invalidateQueries(trpc.adminContent.pathFilter());
		await queryClient.invalidateQueries(trpc.content.pathFilter());
	};

	const create = useMutation(
		trpc.adminContent.stories.create.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				setForm(emptyForm);
				toast.success("Historien er lagt til");
			},
			onError: (error) => toast.error(error.message),
		})
	);

	const update = useMutation(
		trpc.adminContent.stories.update.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				setForm(emptyForm);
				setEditingId(null);
				toast.success("Endringene er lagret");
			},
			onError: (error) => toast.error(error.message),
		})
	);

	const remove = useMutation(
		trpc.adminContent.stories.remove.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				toast.success("Historien er slettet");
			},
			onError: (error) => toast.error(error.message),
		})
	);

	function submit(event: React.FormEvent) {
		event.preventDefault();
		if (form.name.trim().length < 2 || form.quote.trim().length < 10) {
			toast.error("Navn og sitat må fylles ut");
			return;
		}
		const values = {
			name: form.name.trim(),
			company: form.company.trim() || null,
			quote: form.quote.trim(),
			imageUrl: form.imageUrl,
			status: form.status,
			sortOrder: form.sortOrder,
		};
		if (editingId) {
			update.mutate({ id: editingId, values });
			return;
		}
		create.mutate(values);
	}

	return (
		<div className="mx-auto max-w-5xl px-5 py-16">
			<a
				className="font-semibold text-muted-foreground text-sm hover:text-primary"
				href="/admin"
			>
				← Administrasjon
			</a>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Kundehistorier
			</h1>
			<p className="mt-1 text-muted-foreground text-sm">
				Vises på forsiden under «Bedre med en makker».
			</p>

			<form
				className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-6 md:grid-cols-2"
				onSubmit={submit}
			>
				<label className="font-medium text-sm">
					Navn
					<input
						className={fieldClass}
						onChange={(event) => setForm({ ...form, name: event.target.value })}
						value={form.name}
					/>
				</label>
				<label className="font-medium text-sm">
					Bedrift
					<input
						className={fieldClass}
						onChange={(event) =>
							setForm({ ...form, company: event.target.value })
						}
						value={form.company}
					/>
				</label>
				<label className="font-medium text-sm md:col-span-2">
					Sitat
					<textarea
						className={`${fieldClass} min-h-24`}
						onChange={(event) =>
							setForm({ ...form, quote: event.target.value })
						}
						value={form.quote}
					/>
				</label>
				<ImageUpload
					label="Bilde (valgfritt)"
					onChange={(imageUrl) => setForm({ ...form, imageUrl })}
					value={form.imageUrl}
				/>
				<div className="space-y-4">
					<label className="block font-medium text-sm">
						Status
						<select
							className={fieldClass}
							onChange={(event) =>
								setForm({
									...form,
									status: event.target.value as "draft" | "published",
								})
							}
							value={form.status}
						>
							<option value="published">Publisert</option>
							<option value="draft">Utkast</option>
						</select>
					</label>
					<label className="block font-medium text-sm">
						Sortering (lavt tall først)
						<input
							className={fieldClass}
							onChange={(event) =>
								setForm({ ...form, sortOrder: Number(event.target.value) || 0 })
							}
							type="number"
							value={form.sortOrder}
						/>
					</label>
				</div>

				<div className="flex gap-3 md:col-span-2">
					<Button disabled={create.isPending || update.isPending} type="submit">
						{editingId ? "Lagre endringer" : "Legg til historie"}
					</Button>
					{editingId ? (
						<Button
							onClick={() => {
								setEditingId(null);
								setForm(emptyForm);
							}}
							type="button"
							variant="ghostline"
						>
							Avbryt
						</Button>
					) : null}
				</div>
			</form>

			{pending.length > 0 && (
				<section className="mt-8 rounded-2xl border border-secondary/50 bg-secondary/10 p-6">
					<h2 className="font-bold font-display text-heading text-xl">
						Til godkjenning ({pending.length})
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Innsendt av kunder. Ingenting er publisert før du godkjenner.
					</p>
					<ul className="mt-4 space-y-3">
						{pending.map((story) => (
							<li
								className="rounded-xl border border-border bg-card p-4"
								key={story.id}
							>
								<p className="font-medium text-foreground">
									{story.name}
									{story.company ? ` · ${story.company}` : ""}
								</p>
								<p className="mt-1 text-muted-foreground text-sm">
									«{story.quote}»
								</p>
								{story.submittedEmail ? (
									<p className="mt-1 text-muted-foreground text-xs">
										{story.submittedEmail}
									</p>
								) : null}
								<div className="mt-3 flex gap-2">
									<Button
										onClick={() =>
											update.mutate({
												id: story.id,
												values: {
													status: "published",
													sortOrder:
														Math.max(
															0,
															...(stories ?? []).map((item) => item.sortOrder)
														) + 1,
												},
											})
										}
										size="sm"
										type="button"
										variant="turquoise"
									>
										Godkjenn og publiser
									</Button>
									<Button
										onClick={() => {
											if (
												window.confirm(`Avvise historien fra ${story.name}?`)
											) {
												remove.mutate({ id: story.id });
											}
										}}
										size="sm"
										type="button"
										variant="destructive"
									>
										Avvis
									</Button>
								</div>
							</li>
						))}
					</ul>
				</section>
			)}

			{isLoading ? (
				<p className="mt-8 text-muted-foreground text-sm">Laster …</p>
			) : null}

			{stories && stories.length > 0 && (
				<ul className="mt-8 space-y-3">
					{stories.map((story) => (
						<li
							className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
							key={story.id}
						>
							<div>
								<p className="font-medium text-foreground">
									{story.name}
									{story.company ? ` · ${story.company}` : ""}
								</p>
								<p className="line-clamp-1 text-muted-foreground text-sm">
									«{story.quote}»
								</p>
								<p className="text-muted-foreground text-xs">
									{story.status === "published" ? "Publisert" : "Utkast"}
									{story.source === "customer" ? " · innsendt av kunde" : ""} ·
									sortering {story.sortOrder}
								</p>
							</div>
							<div className="flex gap-2">
								<Button
									onClick={() => {
										setEditingId(story.id);
										setForm({
											name: story.name,
											company: story.company ?? "",
											quote: story.quote,
											imageUrl: story.imageUrl,
											status: story.status,
											sortOrder: story.sortOrder,
										});
									}}
									size="sm"
									type="button"
									variant="ghostline"
								>
									Rediger
								</Button>
								<Button
									onClick={() => {
										if (window.confirm(`Slette historien fra ${story.name}?`)) {
											remove.mutate({ id: story.id });
										}
									}}
									size="sm"
									type="button"
									variant="destructive"
								>
									Slett
								</Button>
							</div>
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
