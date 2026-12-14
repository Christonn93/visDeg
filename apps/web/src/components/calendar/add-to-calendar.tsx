"use client";

import type { PublicEvent } from "@visDeg/api/calendar/types";
import { CalendarPlus, Download } from "lucide-react";

import { downloadEventIcs, googleCalendarLink } from "@/utils/calendar-links";

interface AddToCalendarProps {
	event: PublicEvent;
	variant?: "compact" | "full";
}

export function AddToCalendar({
	event,
	variant = "compact",
}: AddToCalendarProps) {
	const compact = variant === "compact";

	return (
		<div
			className={compact ? "flex items-center gap-1" : "flex flex-wrap gap-3"}
		>
			<a
				aria-label={`Legg ${event.title} i Google Calendar`}
				className={
					compact
						? "inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-primary"
						: "inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-semibold text-foreground text-sm transition-colors hover:border-primary hover:text-primary"
				}
				href={googleCalendarLink(event)}
				rel="noopener noreferrer"
				target="_blank"
			>
				<CalendarPlus aria-hidden="true" className="h-4 w-4" />
				Google
			</a>
			<button
				aria-label={`Last ned ${event.title} som kalenderfil`}
				className={
					compact
						? "inline-flex items-center gap-1.5 rounded-md px-2 py-1 font-medium text-muted-foreground text-xs transition-colors hover:bg-muted hover:text-primary"
						: "inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2 font-semibold text-foreground text-sm transition-colors hover:border-primary hover:text-primary"
				}
				onClick={() => downloadEventIcs(event)}
				type="button"
			>
				<Download aria-hidden="true" className="h-4 w-4" />
				.ics
			</button>
		</div>
	);
}
