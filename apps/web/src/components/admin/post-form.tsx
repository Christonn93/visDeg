"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	POST_CATEGORY_IDS,
	POST_CATEGORY_LABELS,
	type PostCategoryId,
} from "@visDeg/api/content/constants";
import type { PublicPost } from "@visDeg/api/content/types";
import { Button } from "@visDeg/ui/components/button";
import { useState } from "react";
import { toast } from "sonner";
import { useTRPC } from "@/utils/trpc";
import { ImageUpload } from "./image-upload";
import { RichTextEditor } from "./rich-text-editor";

const fieldClass =
	"mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
const labelClass = "block text-sm font-medium text-foreground";

function submitLabel(saving: boolean, mode: "create" | "edit"): string {
	if (saving) {
		return "Lagrer …";
	}
	return mode === "create" ? "Opprett innlegg" : "Lagre endringer";
}

function Field({
	label,
	name,
	children,
}: {
	label: string;
	name: string;
	children: React.ReactNode;
}) {
	return (
		<div>
			<label className={labelClass} htmlFor={name}>
				{label}
			</label>
			{children}
		</div>
	);
}

function toLocalInput(iso: string | null): string {
	if (!iso) {
		return "";
	}
	const date = new Date(iso);
	const pad = (value: number) => String(value).padStart(2, "0");
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function PostForm({
	mode,
	initial,
}: {
	mode: "create" | "edit";
	initial?: PublicPost;
}) {
	const trpc = useTRPC();
	const navigate = useNavigate();
	const queryClient = useQueryClient();

	const [title, setTitle] = useState(initial?.title ?? "");
	const [slug, setSlug] = useState(initial?.slug ?? "");
	const [category, setCategory] = useState<PostCategoryId>(
		initial?.category ?? "aktuelt"
	);
	const initialStatus =
		initial?.publishedAt === null || initial?.publishedAt === undefined
			? "draft"
			: "published";
	const [status, setStatus] = useState<"draft" | "published">(initialStatus);
	const [excerpt, setExcerpt] = useState(initial?.excerpt ?? "");
	const [body, setBody] = useState(initial?.body ?? "");
	const [coverImageUrl, setCoverImageUrl] = useState<string | null>(
		initial?.coverImageUrl ?? null
	);
	const [coverImageAlt, setCoverImageAlt] = useState(
		initial?.coverImageAlt ?? ""
	);
	const [authorName, setAuthorName] = useState(initial?.authorName ?? "");
	const [seoTitle, setSeoTitle] = useState(initial?.seoTitle ?? "");
	const [seoDescription, setSeoDescription] = useState(
		initial?.seoDescription ?? ""
	);
	const [publishedAt, setPublishedAt] = useState(
		toLocalInput(initial?.publishedAt ?? null)
	);

	const invalidate = async () => {
		await queryClient.invalidateQueries(trpc.adminContent.pathFilter());
		await queryClient.invalidateQueries(trpc.content.pathFilter());
	};

	const done = async (message: string) => {
		await invalidate();
		toast.success(message);
		await navigate({ to: "/admin/aktuelt" });
	};

	const create = useMutation(
		trpc.adminContent.posts.create.mutationOptions({
			onSuccess: () => done("Innlegget er opprettet"),
			onError: (error) => toast.error(error.message),
		})
	);

	const update = useMutation(
		trpc.adminContent.posts.update.mutationOptions({
			onSuccess: () => done("Endringene er lagret"),
			onError: (error) => toast.error(error.message),
		})
	);

	const saving = create.isPending || update.isPending;

	function handleSubmit(event: React.FormEvent) {
		event.preventDefault();
		if (title.trim().length < 2) {
			toast.error("Tittelen mangler");
			return;
		}

		const values = {
			title: title.trim(),
			slug: slug.trim() || undefined,
			category,
			status,
			excerpt,
			body,
			coverImageUrl,
			coverImageAlt: coverImageAlt.trim() || null,
			authorName: authorName.trim() || null,
			seoTitle: seoTitle.trim() || null,
			seoDescription: seoDescription.trim() || null,
			publishedAt: publishedAt ? new Date(publishedAt).toISOString() : null,
		};

		if (mode === "edit" && initial) {
			update.mutate({ id: initial.id, values });
			return;
		}
		create.mutate(values);
	}

	return (
		<form className="mt-8 space-y-6" onSubmit={handleSubmit}>
			<div className="grid gap-5 md:grid-cols-2">
				<div className="md:col-span-2">
					<Field label="Tittel" name="tittel">
						<input
							className={fieldClass}
							id="tittel"
							onChange={(event) => setTitle(event.target.value)}
							required
							value={title}
						/>
					</Field>
				</div>

				<Field label="Nettadresse (valgfri)" name="nettadresse">
					<input
						className={fieldClass}
						id="nettadresse"
						onChange={(event) => setSlug(event.target.value)}
						placeholder="lages automatisk fra tittelen"
						value={slug}
					/>
				</Field>

				<Field label="Kategori" name="kategori">
					<select
						className={fieldClass}
						id="kategori"
						onChange={(event) =>
							setCategory(event.target.value as PostCategoryId)
						}
						value={category}
					>
						{POST_CATEGORY_IDS.map((id) => (
							<option key={id} value={id}>
								{POST_CATEGORY_LABELS[id]}
							</option>
						))}
					</select>
				</Field>

				<Field label="Status" name="status">
					<select
						className={fieldClass}
						id="status"
						onChange={(event) =>
							setStatus(event.target.value as "draft" | "published")
						}
						value={status}
					>
						<option value="draft">Utkast</option>
						<option value="published">Publisert</option>
					</select>
				</Field>

				<Field label="Publiseringsdato (tomt = nå)" name="publiseringsdato">
					<input
						className={fieldClass}
						id="publiseringsdato"
						onChange={(event) => setPublishedAt(event.target.value)}
						type="datetime-local"
						value={publishedAt}
					/>
				</Field>

				<Field label="Forfatter" name="forfatter">
					<input
						className={fieldClass}
						id="forfatter"
						onChange={(event) => setAuthorName(event.target.value)}
						placeholder="Anja"
						value={authorName}
					/>
				</Field>

				<div className="md:col-span-2">
					<Field label="Ingress (vises i kortet og i søk)" name="ingress">
						<textarea
							className={`${fieldClass} min-h-20`}
							id="ingress"
							maxLength={400}
							onChange={(event) => setExcerpt(event.target.value)}
							value={excerpt}
						/>
					</Field>
				</div>
			</div>

			<RichTextEditor onChange={setBody} value={body} />

			<div className="grid gap-5 md:grid-cols-2">
				<ImageUpload
					alt={coverImageAlt}
					label="Forsidebilde"
					onAltChange={setCoverImageAlt}
					onChange={setCoverImageUrl}
					value={coverImageUrl}
				/>

				<div className="space-y-5">
					<Field label="SEO-tittel (valgfri)" name="seo-tittel">
						<input
							className={fieldClass}
							id="seo-tittel"
							maxLength={200}
							onChange={(event) => setSeoTitle(event.target.value)}
							value={seoTitle}
						/>
					</Field>
					<Field label="SEO-beskrivelse (valgfri)" name="seo-beskrivelse">
						<textarea
							className={`${fieldClass} min-h-20`}
							id="seo-beskrivelse"
							maxLength={300}
							onChange={(event) => setSeoDescription(event.target.value)}
							value={seoDescription}
						/>
					</Field>
				</div>
			</div>

			<div className="flex flex-wrap gap-3 border-border border-t pt-6">
				<Button disabled={saving} size="lg" type="submit">
					{submitLabel(saving, mode)}
				</Button>
				<Button
					onClick={() => navigate({ to: "/admin/aktuelt" })}
					size="lg"
					type="button"
					variant="ghostline"
				>
					Avbryt
				</Button>
			</div>
		</form>
	);
}
