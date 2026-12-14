import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { categoryLabel } from "@visDeg/api/content/constants";
import type { PublicPost } from "@visDeg/api/content/types";
import { Badge } from "@visDeg/ui/components/badge";
import { ArrowLeft, Clock } from "lucide-react";

import { Breadcrumbs } from "@/components/breadcrumbs";
import { ArticleBody } from "@/components/markdown";
import { seoHead } from "@/lib/seo";
import { jsonLdScript, pageStructuredData } from "@/lib/structured-data";
import { formatLongDate } from "@/utils/event-date";

function articleJsonLd(post: PublicPost): unknown {
	return {
		"@context": "https://schema.org",
		"@type": "Article",
		headline: post.title,
		description: post.excerpt,
		datePublished: post.publishedAt ?? undefined,
		dateModified: post.updatedAt,
		author: { "@type": "Organization", name: "VisDEG" },
		publisher: { "@type": "Organization", name: "VisDEG" },
		mainEntityOfPage: `https://visdeg.no/aktuelt/${post.slug}`,
		...(post.coverImageUrl ? { image: post.coverImageUrl } : {}),
	};
}

export const Route = createFileRoute("/aktuelt_/$slug")({
	loader: async ({ context, params }) => {
		const post = await context.queryClient.ensureQueryData(
			context.trpc.content.post.queryOptions({ slug: params.slug })
		);
		if (!post) {
			throw notFound();
		}
		return post;
	},
	head: ({ loaderData }) => {
		if (!loaderData) {
			return seoHead({
				title: "Aktuelt – VisDEG",
				description: "Tips og nytt fra VisDEG.",
				path: "/aktuelt",
			});
		}
		return {
			...seoHead({
				title: loaderData.seoTitle ?? `${loaderData.title} – VisDEG`,
				description:
					loaderData.seoDescription ?? loaderData.excerpt ?? loaderData.title,
				path: `/aktuelt/${loaderData.slug}`,
				type: "article",
				publishedTime: loaderData.publishedAt ?? undefined,
				modifiedTime: loaderData.updatedAt,
				...(loaderData.coverImageUrl
					? {
							image: {
								url: loaderData.coverImageUrl,
								alt: loaderData.coverImageAlt ?? loaderData.title,
							},
						}
					: {}),
			}),
			scripts: [
				...pageStructuredData(),
				jsonLdScript(articleJsonLd(loaderData)),
			],
		};
	},
	component: PostPage,
	notFoundComponent: MissingPost,
});

function MissingPost() {
	return (
		<div className="mx-auto max-w-2xl px-5 py-24 text-center">
			<h1 className="font-bold font-display text-3xl text-heading">
				Fant ikke innlegget
			</h1>
			<p className="mt-3 text-muted-foreground">
				Det kan være flyttet eller tatt av publisering.
			</p>
			<Link
				className="mt-6 inline-block font-semibold text-primary hover:underline"
				to="/aktuelt"
			>
				Se alle innlegg
			</Link>
		</div>
	);
}

function PostPage() {
	const post = Route.useLoaderData();

	return (
		<>
			<Breadcrumbs
				items={[
					{ name: "Hjem", path: "/" },
					{ name: "Aktuelt", path: "/aktuelt" },
					{ name: post.title, path: `/aktuelt/${post.slug}` },
				]}
			/>

			<article className="mx-auto max-w-3xl px-5 pt-8 pb-20">
				<Link
					className="inline-flex items-center gap-2 font-semibold text-muted-foreground text-sm hover:text-primary"
					to="/aktuelt"
				>
					<ArrowLeft aria-hidden="true" className="h-4 w-4" />
					Alle innlegg
				</Link>

				<div className="mt-6 flex flex-wrap items-center gap-2">
					<Badge variant="secondary">{categoryLabel(post.category)}</Badge>
					{post.publishedAt ? (
						<span className="text-muted-foreground text-sm first-letter:uppercase">
							{formatLongDate(post.publishedAt)}
						</span>
					) : null}
					<span className="flex items-center gap-1.5 text-muted-foreground text-sm">
						<Clock aria-hidden="true" className="h-4 w-4" />
						{post.readingMinutes} min
					</span>
				</div>

				<h1 className="mt-4 font-bold font-display text-3xl text-heading md:text-4xl">
					{post.title}
				</h1>

				{post.excerpt ? (
					<p className="mt-4 text-lg text-muted-foreground">{post.excerpt}</p>
				) : null}

				{post.coverImageUrl ? (
					<img
						alt={post.coverImageAlt ?? post.title}
						className="mt-8 w-full rounded-2xl border border-border object-cover"
						height={630}
						src={post.coverImageUrl}
						width={1008}
					/>
				) : null}

				<div className="mt-10">
					<ArticleBody markdown={post.body} />
				</div>

				<div className="mt-14 rounded-2xl border border-border bg-muted/40 p-6">
					<p className="font-bold font-display text-heading text-lg">
						Trenger du hjelp med det du nettopp leste?
					</p>
					<p className="mt-2 text-muted-foreground text-sm">
						Vi tar gjerne en uforpliktende prat om hva som passer for deg.
					</p>
					<Link
						className="mt-4 inline-block font-semibold text-primary hover:underline"
						to="/kontakt"
					>
						Ta kontakt
					</Link>
				</div>
			</article>
		</>
	);
}
