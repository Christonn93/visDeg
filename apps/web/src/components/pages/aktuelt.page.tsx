import { Link } from "@tanstack/react-router";
import type {
	PublicPostSummary,
	PublicSocialPost,
} from "@visDeg/api/content/types";
import { CalendarX } from "lucide-react";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { decorationFor } from "../card/card-decoration";
import { PostCard } from "../card/post.card";
import { SocialCard } from "../card/social.card";
import { PageHero } from "../page-hero";

interface AktueltPageProps {
	hasMore: boolean;
	onLoadMore?: () => void;
	posts: PublicPostSummary[];
	social: PublicSocialPost[];
}

export function AktueltPage({
	posts,
	social,
	hasMore,
	onLoadMore,
}: AktueltPageProps) {
	return (
		<>
			<PageHero
				eyebrow="Aktuelt"
				title={
					<>
						Nytt fra <span className="text-primary">VisDEG</span>
					</>
				}
			>
				Tips, erfaringer og ting vi holder på med – skrevet av oss, ikke av en
				algoritme.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.aktuelt} />

			<section className="mx-auto max-w-6xl px-5 py-16">
				{posts.length === 0 ? (
					<div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
						<CalendarX
							aria-hidden="true"
							className="h-9 w-9 text-muted-foreground"
						/>
						<p className="text-muted-foreground">
							Vi har ikke publisert noe her ennå. Ta gjerne kontakt i
							mellomtiden.
						</p>
						<Link
							className="font-semibold text-primary hover:underline"
							to="/kontakt"
						>
							Kontakt oss
						</Link>
					</div>
				) : (
					<>
						<h2 className="sr-only">Alle innlegg</h2>
						<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
							{posts.map((post, index) => (
								<PostCard
									decoration={decorationFor(index)}
									key={post.id}
									post={post}
								/>
							))}
						</div>

						{hasMore && onLoadMore ? (
							<div className="mt-10 text-center">
								<button
									className="rounded-lg border border-border px-6 py-3 font-semibold text-foreground text-sm transition-colors hover:border-primary hover:text-primary"
									onClick={onLoadMore}
									type="button"
								>
									Vis flere innlegg
								</button>
							</div>
						) : null}
					</>
				)}
			</section>

			{social.length > 0 && (
				<section
					aria-labelledby="sosialt-heading"
					className="border-border border-t bg-muted/30"
				>
					<div className="mx-auto max-w-6xl px-5 py-16">
						<h2
							className="font-bold font-display text-2xl text-heading"
							id="sosialt-heading"
						>
							Fra Instagram og Facebook
						</h2>
						<p className="mt-2 max-w-2xl text-muted-foreground">
							Vi deler tips og hverdagslige ting i sosiale medier. Her ser du
							det siste – uten at noe lastes fra Meta før du klikker.
						</p>
						<div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
							{social.map((item) => (
								<SocialCard item={item} key={item.id} />
							))}
						</div>
					</div>
				</section>
			)}
		</>
	);
}
