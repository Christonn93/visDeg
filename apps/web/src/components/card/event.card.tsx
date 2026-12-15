import { Link } from "@tanstack/react-router";
import { categoryLabel, formatLabel } from "@visDeg/api/calendar/constants";
import type { PublicEvent } from "@visDeg/api/calendar/types";
import { Badge } from "@visDeg/ui/components/badge";
import { buttonClass } from "@visDeg/ui/components/button";
import { ArrowRight, MapPin, Video } from "lucide-react";

import { formatLongDate, formatTimeRange } from "@/utils/event-date";
import { AddToCalendar } from "../calendar/add-to-calendar";
import { CardDecoration } from "./card-decoration";
import type { CardDecorationKind } from "./card-decoration.types";

function locationText(event: PublicEvent): string | null {
	const parts = [event.locationName, event.locationAddress].filter(
		(part): part is string => Boolean(part)
	);
	return parts.length > 0 ? parts.join(", ") : null;
}

export function EventCard({
	event,
	decoration,
}: {
	event: PublicEvent;
	decoration?: CardDecorationKind;
}) {
	const location = locationText(event);
	const isDigital = event.format !== "fysisk";

	return (
		<article className="group relative isolate flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card p-6 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum">
			{decoration ? <CardDecoration kind={decoration} /> : null}
			<div className="flex flex-wrap items-center gap-2">
				<Badge variant="secondary">{categoryLabel(event.category)}</Badge>
				<Badge variant="outline">{formatLabel(event.format)}</Badge>
				{event.price ? (
					<span className="ml-auto font-semibold text-heading text-sm">
						{event.price}
					</span>
				) : null}
			</div>

			<h3 className="mt-4 font-bold font-display text-heading text-lg">
				<Link
					className="hover:text-primary"
					params={{ slug: event.slug }}
					to="/events/$slug"
				>
					{event.title}
				</Link>
			</h3>

			<p className="mt-2 font-medium text-primary text-sm first-letter:uppercase">
				{formatLongDate(event.startAt)}
			</p>
			<p className="text-muted-foreground text-sm">
				{formatTimeRange(event.startAt, event.endAt, event.allDay)}
			</p>

			{location && (
				<p className="mt-3 flex items-start gap-2 text-muted-foreground text-sm">
					{isDigital ? (
						<Video
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
					) : (
						<MapPin
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
					)}
					{location}
				</p>
			)}

			{event.description ? (
				<p className="mt-3 line-clamp-3 flex-1 text-muted-foreground text-sm">
					{event.description}
				</p>
			) : null}

			<div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-border border-t pt-4">
				<div className="flex items-center gap-2">
					{event.registrationUrl ? (
						<a
							className={buttonClass({ size: "sm" })}
							href={event.registrationUrl}
							rel="noopener noreferrer"
							target="_blank"
						>
							Meld deg på
							<ArrowRight aria-hidden="true" className="h-4 w-4" />
						</a>
					) : (
						<Link
							className={buttonClass({ size: "sm", variant: "ghostline" })}
							params={{ slug: event.slug }}
							to="/events/$slug"
						>
							Les mer
						</Link>
					)}
					<AddToCalendar event={event} />
				</div>
			</div>
		</article>
	);
}
