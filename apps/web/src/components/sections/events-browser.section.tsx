import type {
	EventCategoryId,
	EventFormatId,
} from "@visDeg/api/calendar/constants";
import type { PublicEvent } from "@visDeg/api/calendar/types";
import { CalendarDays, LayoutList, Rss } from "lucide-react";
import { icsFeedUrl } from "@/utils/calendar-links";
import {
	currentMonthKey,
	dayKey,
	formatLongDate,
	monthKey,
	monthLabel,
	shiftMonthKey,
} from "@/utils/event-date";
import { EventFilters } from "../calendar/event-filters";
import { MonthView } from "../calendar/month-view";
import { decorationFor } from "../card/card-decoration";
import { EventCard } from "../card/event.card";

export type EventsView = "liste" | "maned";

export interface EventsSearch {
	dag?: string;
	format?: EventFormatId;
	kategori?: EventCategoryId;
	maaned?: string;
	visning?: EventsView;
}

interface EventsBrowserProps {
	events: readonly PublicEvent[];
	onChange: (patch: Partial<EventsSearch>) => void;
	onReset: () => void;
	search: EventsSearch;
}

function filterEvents(
	events: readonly PublicEvent[],
	search: EventsSearch
): PublicEvent[] {
	return events.filter((event) => {
		const categoryMatch =
			!search.kategori || event.category === search.kategori;
		const formatMatch = !search.format || event.format === search.format;
		return categoryMatch && formatMatch;
	});
}

function groupByMonth(events: readonly PublicEvent[]) {
	const groups = new Map<string, PublicEvent[]>();
	for (const event of events) {
		const key = monthKey(event.startAt);
		const bucket = groups.get(key);
		if (bucket) {
			bucket.push(event);
		} else {
			groups.set(key, [event]);
		}
	}
	return [...groups.entries()];
}

export function EventsBrowser({
	events,
	search,
	onChange,
	onReset,
}: EventsBrowserProps) {
	const view: EventsView = search.visning ?? "liste";
	const filtered = filterEvents(events, search);
	const activeMonth =
		search.maaned ??
		(filtered[0] ? monthKey(filtered[0].startAt) : currentMonthKey());
	const monthEvents = filtered.filter(
		(event) => monthKey(event.startAt) === activeMonth
	);
	const dayEvents = search.dag
		? monthEvents.filter((event) => dayKey(event.startAt) === search.dag)
		: [];

	return (
		<section className="mx-auto max-w-6xl px-5 pt-12 pb-24">
			<div className="flex flex-col gap-6 border-border border-b pb-6">
				<div className="flex flex-wrap items-center justify-between gap-3">
					<div className="inline-flex rounded-xl border border-border bg-card p-1">
						<button
							aria-pressed={view === "liste"}
							className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold text-sm transition-colors ${
								view === "liste"
									? "bg-primary text-primary-foreground"
									: "text-muted-foreground hover:text-foreground"
							}`}
							onClick={() => onChange({ visning: "liste" })}
							type="button"
						>
							<LayoutList aria-hidden="true" className="h-4 w-4" />
							Liste
						</button>
						<button
							aria-pressed={view === "maned"}
							className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-semibold text-sm transition-colors ${
								view === "maned"
									? "bg-primary text-primary-foreground"
									: "text-muted-foreground hover:text-foreground"
							}`}
							onClick={() => onChange({ visning: "maned" })}
							type="button"
						>
							<CalendarDays aria-hidden="true" className="h-4 w-4" />
							Måned
						</button>
					</div>

					<a
						className="inline-flex items-center gap-2 font-semibold text-primary text-sm hover:underline"
						href={icsFeedUrl()}
					>
						<Rss aria-hidden="true" className="h-4 w-4" />
						Abonner på kalenderen
					</a>
				</div>

				<EventFilters
					activeCategory={search.kategori}
					activeFormat={search.format}
					onChangeCategory={(kategori) =>
						onChange({ kategori, dag: undefined })
					}
					onChangeFormat={(format) => onChange({ format, dag: undefined })}
				/>
			</div>

			{filtered.length === 0 && (
				<div className="mt-10 rounded-2xl border border-border bg-card p-10 text-center">
					<p className="font-bold font-display text-heading text-lg">
						Ingen treff akkurat nå
					</p>
					<p className="mt-2 text-muted-foreground text-sm">
						Prøv et annet filter, eller se alle kommende arrangementer.
					</p>
					<button
						className="mt-4 font-semibold text-primary text-sm hover:underline"
						onClick={onReset}
						type="button"
					>
						Vis alle arrangementer
					</button>
				</div>
			)}

			{filtered.length > 0 && view === "liste" && (
				<div className="mt-10 space-y-14">
					{groupByMonth(filtered).map(([key, monthItems]) => (
						<div key={key}>
							<h2 className="mb-5 font-bold font-display text-heading text-xl first-letter:uppercase">
								{monthLabel(key)}
							</h2>
							<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
								{monthItems.map((event, index) => (
									<EventCard
										decoration={decorationFor(index)}
										event={event}
										key={event.id}
									/>
								))}
							</div>
						</div>
					))}
				</div>
			)}

			{filtered.length > 0 && view === "maned" && (
				<div className="mt-10 space-y-8">
					<MonthView
						events={filtered}
						month={activeMonth}
						onSelectDay={(dag) => onChange({ dag })}
						onShiftMonth={(delta) =>
							onChange({
								maaned: shiftMonthKey(activeMonth, delta),
								dag: undefined,
							})
						}
						onToday={() =>
							onChange({ maaned: currentMonthKey(), dag: undefined })
						}
						selectedDay={search.dag}
					/>

					<div>
						<h2 className="mb-4 font-bold font-display text-heading text-xl">
							{search.dag
								? formatLongDate(`${search.dag}T12:00:00.000Z`)
								: `Alt i ${monthLabel(activeMonth).toLowerCase()}`}
						</h2>

						{search.dag && dayEvents.length === 0 && (
							<p className="rounded-xl border border-border bg-card p-6 text-muted-foreground text-sm">
								Ingen arrangementer denne dagen. Velg en annen dag, eller bytt
								til listevisning.
							</p>
						)}

						<div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
							{(search.dag ? dayEvents : monthEvents).map((event, index) => (
								<EventCard
									decoration={decorationFor(index)}
									event={event}
									key={event.id}
								/>
							))}
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
