"use client";

import { Button } from "@visDeg/ui/components/button";
import { ExternalLink, PlayCircle } from "lucide-react";
import { useId } from "react";

import { useConsent } from "@/hooks/use-consent";
import { DENY_ALL, hasConsent, saveConsent } from "@/lib/consent";

interface ConsentEmbedProps {
	allow?: string;
	aspect?: "video" | "map";
	description?: string;
	/** Direkte lenke til innholdet, alltid tilgjengelig uten samtykke. */
	href: string;
	provider: string;
	/** iframe-src. Lastes først etter samtykke. */
	src: string;
	title: string;
}

/**
 * Tredjepartsinnhold (YouTube, Maps, Instagram, Facebook) lastes først når
 * brukeren har samtykket til «Innebygd innhold». Før det vises et statisk
 * plassholderkort med lenke – ingen tredjepartsforespørsler, ingen cookies.
 */
export function ConsentEmbed({
	provider,
	title,
	href,
	src,
	description,
	aspect = "video",
	allow,
}: ConsentEmbedProps) {
	const record = useConsent();
	const allowed = hasConsent("embeds", record);
	const headingId = useId();

	if (allowed) {
		return (
			<div
				className={
					aspect === "video"
						? "relative aspect-video w-full overflow-hidden rounded-2xl border border-border"
						: "relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-border"
				}
			>
				<iframe
					allow={allow}
					className="absolute inset-0 h-full w-full"
					loading="lazy"
					src={src}
					title={title}
				/>
			</div>
		);
	}

	return (
		<div className="rounded-2xl border border-border bg-card p-8 text-center">
			<PlayCircle
				aria-hidden="true"
				className="mx-auto h-10 w-10 text-primary"
			/>
			<h3
				className="mt-4 font-bold font-display text-heading text-lg"
				id={headingId}
			>
				{title}
			</h3>
			<p className="mx-auto mt-2 max-w-md text-muted-foreground text-sm">
				{description ??
					`Innholdet ligger hos ${provider}. Det lastes ikke før du godtar, fordi ${provider} setter egne informasjonskapsler.`}
			</p>

			<div className="mt-5 flex flex-wrap items-center justify-center gap-3">
				<Button
					onClick={() => {
						const current = record?.choices ?? DENY_ALL;
						saveConsent({ ...current, embeds: true });
					}}
					size="lg"
				>
					Last inn fra {provider}
				</Button>
				<a
					className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-semibold text-foreground text-sm transition-colors hover:border-primary hover:text-primary"
					href={href}
					rel="noopener noreferrer"
					target="_blank"
				>
					Åpne hos {provider}
					<ExternalLink aria-hidden="true" className="h-4 w-4" />
				</a>
			</div>
		</div>
	);
}
