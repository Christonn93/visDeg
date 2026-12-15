import { platformLabel } from "@visDeg/api/content/constants";
import type { PublicSocialPost } from "@visDeg/api/content/types";
import { ExternalLink } from "lucide-react";
import { siFacebook, siInstagram } from "simple-icons";

import { formatLongDate } from "@/utils/event-date";
import { CardDecoration } from "./card-decoration";

const icons = {
	instagram: siInstagram.path,
	facebook: siFacebook.path,
};

/**
 * Kort for et innlegg fra Instagram eller Facebook. Vi viser bilde, tekst og
 * lenke – ingen tredjepartsskript, ingen cookies, ingenting som lastes før du
 * selv klikker.
 */
export function SocialCard({ item }: { item: PublicSocialPost }) {
	return (
		<a
			className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-turquoise"
			href={item.url}
			rel="noopener noreferrer"
			target="_blank"
		>
			<CardDecoration kind="sprig" />
			{item.imageUrl ? (
				<div className="aspect-square overflow-hidden bg-muted">
					<img
						alt={
							item.caption
								? item.caption.slice(0, 120)
								: "Innlegg fra sosiale medier"
						}
						className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
						height={800}
						loading="lazy"
						src={item.imageUrl}
						width={800}
					/>
				</div>
			) : null}

			<div className="flex flex-1 flex-col p-5">
				<div className="flex items-center gap-2 font-semibold text-muted-foreground text-xs">
					<svg
						aria-hidden="true"
						className="h-4 w-4 fill-current"
						viewBox="0 0 24 24"
					>
						<path d={icons[item.platform]} />
					</svg>
					{platformLabel(item.platform)}
					{item.postedAt ? (
						<span className="ml-auto first-letter:uppercase">
							{formatLongDate(item.postedAt)}
						</span>
					) : null}
				</div>

				{item.caption ? (
					<p className="mt-3 line-clamp-4 flex-1 text-muted-foreground text-sm">
						{item.caption}
					</p>
				) : null}

				<span className="mt-4 inline-flex items-center gap-1 font-semibold text-primary text-sm">
					Se innlegget
					<ExternalLink aria-hidden="true" className="h-4 w-4" />
				</span>
			</div>
		</a>
	);
}
