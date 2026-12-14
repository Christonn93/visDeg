import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import {
	SOCIAL_PLATFORM_IDS,
	SOCIAL_PLATFORM_LABELS,
	type SocialPlatformId,
} from "@visDeg/api/content/constants";
import { Button } from "@visDeg/ui/components/button";
import { useState } from "react";
import { toast } from "sonner";

import { ImageUpload } from "@/components/admin/image-upload";
import { requireAdminSession } from "@/utils/admin-guard";
import { useTRPC } from "@/utils/trpc";

export const Route = createFileRoute("/admin/sosialt")({
	ssr: false,
	beforeLoad: requireAdminSession,
	head: () => ({ meta: [{ name: "robots", content: "noindex, nofollow" }] }),
	component: AdminSocialPage,
});

const fieldClass =
	"mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm";

const emptyForm = {
	platform: "instagram" as SocialPlatformId,
	url: "",
	caption: "",
	imageUrl: null as string | null,
	postedAt: "",
	status: "published" as "draft" | "published",
};

function AdminSocialPage() {
	const trpc = useTRPC();
	const queryClient = useQueryClient();
	const [form, setForm] = useState(emptyForm);
	const [editingId, setEditingId] = useState<string | null>(null);

	const { data: items, status } = useQuery(
		trpc.adminContent.social.listAll.queryOptions()
	);
	const isLoading = status === "pending";

	const invalidate = async () => {
		await queryClient.invalidateQueries(trpc.adminContent.pathFilter());
		await queryClient.invalidateQueries(trpc.content.pathFilter());
	};

	const create = useMutation(
		trpc.adminContent.social.create.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				setForm(emptyForm);
				toast.success("Innlegget er lagt til");
			},
			onError: (error) => toast.error(error.message),
		})
	);

	const update = useMutation(
		trpc.adminContent.social.update.mutationOptions({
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
		trpc.adminContent.social.remove.mutationOptions({
			onSuccess: async () => {
				await invalidate();
				toast.success("Innlegget er slettet");
			},
			onError: (error) => toast.error(error.message),
		})
	);

	function submit(event: React.FormEvent) {
		event.preventDefault();
		if (!form.url.trim()) {
			toast.error("Lim inn lenken til innlegget");
			return;
		}
		const values = {
			platform: form.platform,
			url: form.url.trim(),
			caption: form.caption.trim(),
			imageUrl: form.imageUrl,
			postedAt: form.postedAt
				? new Date(form.postedAt).toISOString()
				: new Date().toISOString(),
			status: form.status,
		};
		if (editingId) {
			update.mutate({ id: editingId, values });
			return;
		}
		create.mutate(values);
	}

	return (
		<div className="mx-auto max-w-4xl px-5 py-16">
			<a
				className="font-semibold text-muted-foreground text-sm hover:text-primary"
				href="/admin"
			>
				← Administrasjon
			</a>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Sosiale medier
			</h1>
			<p className="mt-2 max-w-2xl text-muted-foreground text-sm">
				Legg inn innlegg fra Instagram og Facebook manuelt: lim inn lenken, legg
				ved bildetekst og et bilde. Da vises de på /aktuelt uten at Meta får
				sette informasjonskapsler på besøkende.
			</p>

			<form
				className="mt-8 grid gap-4 rounded-2xl border border-border bg-card p-6 md:grid-cols-2"
				onSubmit={submit}
			>
				<label className="font-medium text-sm">
					Plattform
					<select
						className={fieldClass}
						onChange={(event) =>
							setForm({
								...form,
								platform: event.target.value as SocialPlatformId,
							})
						}
						value={form.platform}
					>
						{SOCIAL_PLATFORM_IDS.map((id) => (
							<option key={id} value={id}>
								{SOCIAL_PLATFORM_LABELS[id]}
							</option>
						))}
					</select>
				</label>

				<label className="font-medium text-sm">
					Dato
					<input
						className={fieldClass}
						onChange={(event) =>
							setForm({ ...form, postedAt: event.target.value })
						}
						type="datetime-local"
						value={form.postedAt}
					/>
				</label>

				<label className="font-medium text-sm md:col-span-2">
					Lenke til innlegget
					<input
						className={fieldClass}
						onChange={(event) => setForm({ ...form, url: event.target.value })}
						placeholder="https://www.instagram.com/p/…"
						type="url"
						value={form.url}
					/>
				</label>

				<label className="font-medium text-sm md:col-span-2">
					Bildetekst
					<textarea
						className={`${fieldClass} min-h-24`}
						onChange={(event) =>
							setForm({ ...form, caption: event.target.value })
						}
						value={form.caption}
					/>
				</label>

				<ImageUpload
					label="Bilde"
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
				</div>

				<div className="flex gap-3 md:col-span-2">
					<Button disabled={create.isPending || update.isPending} type="submit">
						{editingId ? "Lagre endringer" : "Legg til innlegg"}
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

			{isLoading ? (
				<p className="mt-8 text-muted-foreground text-sm">Laster …</p>
			) : null}

			{items && items.length > 0 && (
				<ul className="mt-8 space-y-3">
					{items.map((item) => (
						<li
							className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-card p-4"
							key={item.id}
						>
							<div className="min-w-0">
								<p className="font-medium text-foreground">
									{SOCIAL_PLATFORM_LABELS[item.platform]}
									<span className="ml-2 text-muted-foreground text-xs">
										{item.status === "published" ? "Publisert" : "Utkast"} ·{" "}
										{item.source}
									</span>
								</p>
								<p className="line-clamp-1 text-muted-foreground text-sm">
									{item.caption || item.url}
								</p>
							</div>
							<div className="flex gap-2">
								<Button
									onClick={() => {
										setEditingId(item.id);
										setForm({
											platform: item.platform,
											url: item.url,
											caption: item.caption,
											imageUrl: item.imageUrl,
											postedAt: item.postedAt ? item.postedAt.slice(0, 16) : "",
											status: item.status,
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
										if (window.confirm("Slette innlegget?")) {
											remove.mutate({ id: item.id });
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
