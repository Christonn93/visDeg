import { Link } from "@tanstack/react-router";
import { categoryLabel } from "@visDeg/api/content/constants";
import type { PublicPostSummary } from "@visDeg/api/content/types";
import { Badge } from "@visDeg/ui/components/badge";
import { ArrowRight, Clock } from "lucide-react";

import { formatLongDate } from "@/utils/event-date";
import { CardDecoration } from "./card-decoration";
import type { CardDecorationKind } from "./card-decoration.types";

export function PostCard({
	post,
	decoration,
}: {
	post: PublicPostSummary;
	decoration?: CardDecorationKind;
}) {
	return (
		<article className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum">
			{decoration ? <CardDecoration kind={decoration} /> : null}
			{post.coverImageUrl ? (
				<Link
					className="block aspect-[16/10] overflow-hidden bg-muted"
					params={{ slug: post.slug }}
					tabIndex={-1}
					to="/aktuelt/$slug"
				>
					<img
						alt={post.coverImageAlt ?? post.title}
						className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03] motion-reduce:transition-none"
						height={630}
						loading="lazy"
						src={post.coverImageUrl}
						width={1008}
					/>
				</Link>
			) : null}

			<div className="flex flex-1 flex-col p-6">
				<div className="flex flex-wrap items-center gap-2">
					<Badge variant="secondary">{categoryLabel(post.category)}</Badge>
					{post.publishedAt ? (
						<span className="text-muted-foreground text-xs first-letter:uppercase">
							{formatLongDate(post.publishedAt)}
						</span>
					) : null}
				</div>

				<h3 className="mt-3 font-bold font-display text-heading text-lg">
					<Link
						className="hover:text-primary"
						params={{ slug: post.slug }}
						to="/aktuelt/$slug"
					>
						{post.title}
					</Link>
				</h3>

				{post.excerpt ? (
					<p className="mt-2 line-clamp-3 flex-1 text-muted-foreground text-sm">
						{post.excerpt}
					</p>
				) : null}

				<div className="mt-5 flex items-center justify-between border-border border-t pt-4 text-sm">
					<span className="flex items-center gap-1.5 text-muted-foreground">
						<Clock aria-hidden="true" className="h-4 w-4" />
						{post.readingMinutes} min lesing
					</span>
					<Link
						className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
						params={{ slug: post.slug }}
						to="/aktuelt/$slug"
					>
						Les
						<ArrowRight aria-hidden="true" className="h-4 w-4" />
					</Link>
				</div>
			</div>
		</article>
	);
}
