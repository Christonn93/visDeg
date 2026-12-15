import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { ArrowRight, CalendarX } from "lucide-react";
import { useTRPC } from "@/utils/trpc";
import { decorationFor } from "../card/card-decoration";
import { EventCard } from "../card/event.card";
import { SectionTitle } from "../section-title";

export function EventsPreviewSection() {
	const trpc = useTRPC();
	const { data: upcoming } = useSuspenseQuery(
		trpc.event.upcoming.queryOptions({ limit: 3 })
	);

	return (
		<section
			className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24"
			id="aktiviteter"
		>
			<SectionTitle
				sub="Kommende aktiviteter fra kalenderen vår. Bli med på faglig påfyll, arbeidsdager og fellesskap."
				title={
					<>
						Dette skjer hos <span className="text-primary">VisDEG</span>
					</>
				}
			/>

			{upcoming.length > 0 ? (
				<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
					{upcoming.map((item, index) => (
						<EventCard
							decoration={decorationFor(index)}
							event={item}
							key={item.id}
						/>
					))}
				</div>
			) : (
				<div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-border bg-card py-16 text-center">
					<CalendarX className="h-9 w-9 text-muted-foreground" />
					<p className="text-muted-foreground">
						Ingen kommende aktiviteter akkurat nå. Ta gjerne kontakt for å høre
						hva som er på vei.
					</p>
				</div>
			)}

			<div className="mt-10 text-center">
				<Link
					className={buttonClass({ size: "lg", variant: "ghostline" })}
					to="/events"
				>
					Se hele kalenderen <ArrowRight aria-hidden="true" />
				</Link>
			</div>
		</section>
	);
}
