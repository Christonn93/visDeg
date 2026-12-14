"use client";

import { stripTrailingSlash } from "@visDeg/api/text/url";
import { Button } from "@visDeg/ui/components/button";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { ENV } from "@/env.public";

interface ImageUploadProps {
	alt?: string | null;
	label?: string;
	onAltChange?: (value: string) => void;
	onChange: (value: string | null) => void;
	value: string | null;
}

/**
 * Laster opp til R2 via server-workeren. Krever innlogget redaktør
 * (ADMIN_EMAILS). Returnerer en absolutt URL som lagres på innlegget.
 */
export function ImageUpload({
	value,
	alt,
	label = "Bilde",
	onChange,
	onAltChange,
}: ImageUploadProps) {
	const inputRef = useRef<HTMLInputElement>(null);
	const [uploading, setUploading] = useState(false);

	async function upload(file: File) {
		setUploading(true);
		try {
			const body = new FormData();
			body.append("file", file);
			const response = await fetch(
				`${stripTrailingSlash(ENV.VITE_SERVER_URL)}/api/media`,
				{ method: "POST", body, credentials: "include" }
			);
			const payload = (await response.json()) as {
				url?: string;
				error?: string;
			};
			if (!(response.ok && payload.url)) {
				throw new Error(payload.error ?? "Opplastingen feilet");
			}
			onChange(payload.url);
			toast.success("Bildet er lastet opp");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Opplastingen feilet"
			);
		} finally {
			setUploading(false);
			if (inputRef.current) {
				inputRef.current.value = "";
			}
		}
	}

	return (
		<div className="space-y-2">
			<span className="block font-medium text-foreground text-sm">{label}</span>

			{value ? (
				<div className="space-y-2">
					<img
						alt={alt ?? ""}
						className="max-h-48 w-full rounded-lg border border-border object-cover"
						height={300}
						src={value}
						width={500}
					/>
					<div className="flex flex-wrap items-center gap-2">
						<Button
							onClick={() => inputRef.current?.click()}
							size="sm"
							type="button"
							variant="ghostline"
						>
							Bytt bilde
						</Button>
						<Button
							onClick={() => onChange(null)}
							size="sm"
							type="button"
							variant="ghostline"
						>
							<Trash2 aria-hidden="true" className="h-4 w-4" />
							Fjern
						</Button>
					</div>
				</div>
			) : (
				<Button
					disabled={uploading}
					onClick={() => inputRef.current?.click()}
					size="sm"
					type="button"
					variant="ghostline"
				>
					{uploading ? (
						<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
					) : (
						<ImagePlus aria-hidden="true" className="h-4 w-4" />
					)}
					{uploading ? "Laster opp …" : "Last opp bilde"}
				</Button>
			)}

			{onAltChange && value ? (
				<input
					className="mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm"
					onChange={(event) => onAltChange(event.target.value)}
					placeholder="Alternativ tekst (beskriv bildet)"
					value={alt ?? ""}
				/>
			) : null}

			<input
				accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
				className="sr-only"
				onChange={(event) => {
					const file = event.target.files?.[0];
					if (file) {
						upload(file).catch((error: unknown) => {
							toast.error(
								error instanceof Error ? error.message : "Opplastingen feilet"
							);
						});
					}
				}}
				ref={inputRef}
				type="file"
			/>
			<p className="text-muted-foreground text-xs">
				JPG, PNG, WebP eller SVG. Maks 5 MB.
			</p>
		</div>
	);
}
