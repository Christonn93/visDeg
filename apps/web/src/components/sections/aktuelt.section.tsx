import { useQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { ArrowRight, CalendarDays, Camera, Sparkles } from "lucide-react";
import { useTRPC } from "@/utils/trpc";
import { decorationFor } from "../card/card-decoration";
import { PostCard } from "../card/post.card";
import { SectionTitle } from "../section-title";

/**
 * Startkort til det første innlegget er publisert i /admin/aktuelt. Speiler
 * tilbudene som faktisk finnes, og forsvinner automatisk så snart noe er
 * publisert i CMS-et.
 */
const FALLBACK_HIGHLIGHTS = [
	{
		icon: Sparkles,
		tag: "Tilbud",
		title: "VIP-dagene er tilbake",
		text: "Tre timer med to markedsførere som gir deg og bedriften et solid løft – med konkrete ideer du kan bruke med en gang.",
		cta: "Se VIP-dagen",
		to: "/tjenester" as const,
	},
	{
		icon: Camera,
		tag: "Nyhet",
		title: "Nye fotopakker for gründere",
		text: "Profilbilder, produktbilder og innholdsbilder – tilpasset deg som driver lite og skal mye.",
		cta: "Se fotopakkene",
		to: "/tjenester" as const,
	},
	{
		icon: CalendarDays,
		tag: "Fast aktivitet",
		title: "Markedsføringsmandag",
		text: "Faglig påfyll, inspirasjon og tid til å jobbe med egen markedsføring – sammen med andre.",
		cta: "Se neste dato",
		to: "/events" as const,
	},
];

/**
 * Forsidens Aktuelt-seksjon. Leser de tre nyeste publiserte innleggene fra
 * CMS-et. Tom tilstand er en invitasjon, ikke en feil.
 */
export function AktueltSection() {
	const trpc = useTRPC();
	const { data: posts } = useQuery(
		trpc.content.latestPosts.queryOptions({ limit: 3 })
	);

	return (
		<section
			className="scroll-mt-24 border-border border-y bg-muted/40"
			id="aktuelt"
		>
			<div className="mx-auto max-w-6xl px-5 py-24">
				<SectionTitle
					sub="Tips, erfaringer og ting vi holder på med."
					title={
						<>
							Aktuelt hos <span className="text-primary">VisDEG</span>
						</>
					}
				/>

				{posts && posts.length > 0 ? (
					<div className="grid gap-6 md:grid-cols-3">
						{posts.map((post, index) => (
							<PostCard
								decoration={decorationFor(index)}
								key={post.id}
								post={post}
							/>
						))}
					</div>
				) : (
					<div className="grid gap-6 md:grid-cols-3">
						{FALLBACK_HIGHLIGHTS.map((highlight) => (
							<Link
								className="group flex flex-col rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
								key={highlight.title}
								to={highlight.to}
							>
								<div className="flex items-center justify-between gap-4">
									<div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
										<highlight.icon aria-hidden="true" className="h-5 w-5" />
									</div>
									<span className="font-semibold text-primary text-xs uppercase tracking-[0.18em]">
										{highlight.tag}
									</span>
								</div>
								<h3 className="mt-6 font-bold text-heading text-xl">
									{highlight.title}
								</h3>
								<p className="mt-3 flex-1 text-muted-foreground text-sm leading-relaxed">
									{highlight.text}
								</p>
								<span className="mt-6 inline-flex items-center gap-2 font-semibold text-primary text-sm">
									{highlight.cta}
									<ArrowRight aria-hidden="true" className="h-4 w-4" />
								</span>
							</Link>
						))}
					</div>
				)}

				<div className="mt-10 text-center">
					<Link
						className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
						to="/aktuelt"
					>
						Se alt som er skrevet
						<ArrowRight aria-hidden="true" className="h-4 w-4" />
					</Link>
				</div>
			</div>
		</section>
	);
}
