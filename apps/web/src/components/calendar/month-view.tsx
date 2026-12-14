import type { PublicEvent } from "@visDeg/api/calendar/types";
import { ChevronLeft, ChevronRight } from "lucide-react";

import {
	currentMonthKey,
	dayKey,
	monthCells,
	monthLabel,
	WEEKDAY_LABELS,
} from "@/utils/event-date";

interface MonthViewProps {
	events: readonly PublicEvent[];
	month: string;
	onSelectDay: (day?: string) => void;
	onShiftMonth: (delta: number) => void;
	onToday: () => void;
	selectedDay?: string;
}

function groupByDay(
	events: readonly PublicEvent[]
): Map<string, PublicEvent[]> {
	const grouped = new Map<string, PublicEvent[]>();
	for (const event of events) {
		const key = dayKey(event.startAt);
		const bucket = grouped.get(key);
		if (bucket) {
			bucket.push(event);
		} else {
			grouped.set(key, [event]);
		}
	}
	return grouped;
}

const MAX_VISIBLE = 2;

function dayBadgeClass(isToday: boolean, isSelected: boolean): string {
	if (isToday) {
		return "bg-secondary text-secondary-foreground";
	}
	if (isSelected) {
		return "bg-primary text-primary-foreground";
	}
	return "text-foreground";
}

export function MonthView({
	events,
	month,
	selectedDay,
	onSelectDay,
	onShiftMonth,
	onToday,
}: MonthViewProps) {
	const byDay = groupByDay(events);
	const cells = monthCells(month);
	const today = dayKey(new Date().toISOString());
	const isCurrentMonth = month === currentMonthKey();

	return (
		<div className="overflow-hidden rounded-2xl border border-border bg-card">
			<div className="flex flex-wrap items-center justify-between gap-3 border-border border-b px-4 py-3">
				<div className="flex items-center gap-2">
					<button
						aria-label="Forrige måned"
						className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
						onClick={() => onShiftMonth(-1)}
						type="button"
					>
						<ChevronLeft aria-hidden="true" className="h-4 w-4" />
					</button>
					<button
						aria-label="Neste måned"
						className="grid h-9 w-9 place-items-center rounded-lg border border-border text-foreground transition-colors hover:border-primary hover:text-primary"
						onClick={() => onShiftMonth(1)}
						type="button"
					>
						<ChevronRight aria-hidden="true" className="h-4 w-4" />
					</button>
					<h3 className="ml-2 font-bold font-display text-heading text-lg first-letter:uppercase">
						{monthLabel(month)}
					</h3>
				</div>
				{!isCurrentMonth && (
					<button
						className="rounded-lg px-3 py-1.5 font-semibold text-primary text-sm hover:underline"
						onClick={onToday}
						type="button"
					>
						Gå til denne måneden
					</button>
				)}
			</div>

			<div className="grid grid-cols-7 border-border border-b bg-muted/40 text-center font-semibold text-[11px] text-muted-foreground uppercase tracking-[0.1em]">
				{WEEKDAY_LABELS.map((label) => (
					<div className="py-2" key={label}>
						{label}
					</div>
				))}
			</div>

			<div className="grid grid-cols-7">
				{cells.map((cell) => {
					const dayEvents = byDay.get(cell.key) ?? [];
					const hasEvents = dayEvents.length > 0;
					const isSelected = selectedDay === cell.key;
					const isToday = cell.key === today;

					const content = (
						<>
							<span
								className={`inline-flex h-6 w-6 items-center justify-center rounded-full font-semibold text-xs ${dayBadgeClass(
									isToday,
									isSelected
								)}`}
							>
								{cell.day}
							</span>

							<span className="mt-1 hidden flex-col gap-1 md:flex">
								{dayEvents.slice(0, MAX_VISIBLE).map((event) => (
									<span
										className="truncate rounded bg-accent px-1.5 py-0.5 text-left text-[11px] text-foreground leading-tight"
										key={event.id}
									>
										{event.title}
									</span>
								))}
								{dayEvents.length > MAX_VISIBLE && (
									<span className="text-[11px] text-muted-foreground">
										+{dayEvents.length - MAX_VISIBLE} mer
									</span>
								)}
							</span>

							{hasEvents && (
								<span className="mt-1 flex gap-1 md:hidden">
									{dayEvents.slice(0, 3).map((event) => (
										<span
											className="h-1.5 w-1.5 rounded-full bg-primary"
											key={event.id}
										/>
									))}
								</span>
							)}
						</>
					);

					if (!cell.inMonth) {
						return (
							<div
								className="min-h-16 border-border/60 border-r border-b p-1.5 text-muted-foreground/40 last:border-r-0"
								key={cell.key}
							>
								<span className="inline-flex h-6 w-6 items-center justify-center text-xs">
									{cell.day}
								</span>
							</div>
						);
					}

					return (
						<button
							aria-label={`${cell.key}${hasEvents ? `, ${dayEvents.length} arrangement(er)` : ""}`}
							aria-pressed={isSelected}
							className={`min-h-16 border-border/60 border-r border-b p-1.5 text-left align-top transition-colors last:border-r-0 hover:bg-muted/60 md:min-h-24 ${
								isSelected ? "bg-accent/70" : ""
							}`}
							key={cell.key}
							onClick={() => onSelectDay(isSelected ? undefined : cell.key)}
							type="button"
						>
							{content}
						</button>
					);
				})}
			</div>
		</div>
	);
}
