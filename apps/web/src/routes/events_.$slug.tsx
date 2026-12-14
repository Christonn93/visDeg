import { createFileRoute, Link, notFound } from "@tanstack/react-router";
import { categoryLabel, formatLabel } from "@visDeg/api/calendar/constants";
import type { PublicEvent } from "@visDeg/api/calendar/types";
import { Badge } from "@visDeg/ui/components/badge";
import { buttonClass } from "@visDeg/ui/components/button";
import { ArrowLeft, ExternalLink, MapPin, Video } from "lucide-react";
import { Breadcrumbs } from "@/components/breadcrumbs";
import { AddToCalendar } from "@/components/calendar/add-to-calendar";
import { seoHead } from "@/lib/seo";
import { pageStructuredData } from "@/lib/structured-data";
import { formatLongDate, formatTimeRange } from "@/utils/event-date";

const PARAGRAPH_BREAK = /\n{2,}/;

function eventJsonLd(event: PublicEvent): unknown {
	return {
		"@context": "https://schema.org",
		"@type": "Event",
		name: event.title,
		description: event.description,
		startDate: event.startAt,
		endDate: event.endAt,
		eventStatus:
			event.status === "cancelled"
				? "https://schema.org/EventCancelled"
				: "https://schema.org/EventScheduled",
		eventAttendanceMode:
			event.format === "digitalt"
				? "https://schema.org/OnlineEventAttendanceMode"
				: "https://schema.org/OfflineEventAttendanceMode",
		location:
			event.format === "digitalt"
				? {
						"@type": "VirtualLocation",
						url: event.registrationUrl ?? "https://visdeg.no",
					}
				: {
						"@type": "Place",
						name: event.locationName ?? "VisDEG",
						address: {
							"@type": "PostalAddress",
							streetAddress: event.locationAddress ?? "Hinderveien 5B",
							addressLocality: "Sandefjord",
							addressCountry: "NO",
						},
					},
		...(event.price
			? {
					offers: {
						"@type": "Offer",
						priceCurrency: "NOK",
						availability:
							event.status === "cancelled"
								? "https://schema.org/SoldOut"
								: "https://schema.org/InStock",
						url: event.registrationUrl ?? "https://visdeg.no/events",
					},
				}
			: {}),
		organizer: {
			"@type": "Organization",
			name: "VisDEG",
			url: "https://visdeg.no",
		},
	};
}

export const Route = createFileRoute("/events_/$slug")({
	loader: async ({ context, params }) => {
		const event = await context.queryClient.ensureQueryData(
			context.trpc.event.bySlug.queryOptions({ slug: params.slug })
		);
		if (!event) {
			throw notFound();
		}
		return event;
	},
	head: ({ loaderData }) => {
		if (!loaderData) {
			return seoHead({
				title: "Arrangement – VisDEG",
				description: "Se kommende arrangementer hos VisDEG i Sandefjord.",
				path: "/events",
			});
		}

		const description =
			loaderData.description ||
			`${loaderData.title} – ${formatLongDate(loaderData.startAt)} hos VisDEG.`;

		return {
			...seoHead({
				title: `${loaderData.title} – VisDEG`,
				description: description.slice(0, 160),
				path: `/events/${loaderData.slug}`,
				type: "article",
				publishedTime: loaderData.startAt,
				modifiedTime: loaderData.startAt,
			}),
			scripts: pageStructuredData(eventJsonLd(loaderData)),
		};
	},
	component: EventDetailPage,
});

function EventDetailPage() {
	const event = Route.useLoaderData();
	const location = [event.locationName, event.locationAddress]
		.filter(Boolean)
		.join(", ");
	const isDigital = event.format !== "fysisk";

	return (
		<>
			<Breadcrumbs
				items={[
					{ name: "Hjem", path: "/" },
					{ name: "Kalender", path: "/events" },
					{ name: event.title, path: `/events/${event.slug}` },
				]}
			/>
			<article className="mx-auto max-w-3xl px-5 pt-8 pb-16">
				<Link
					className="inline-flex items-center gap-2 font-semibold text-muted-foreground text-sm transition-colors hover:text-primary"
					to="/events"
				>
					<ArrowLeft aria-hidden="true" className="h-4 w-4" />
					Alle arrangementer
				</Link>

				<div className="mt-8 flex flex-wrap items-center gap-2">
					<Badge variant="secondary">{categoryLabel(event.category)}</Badge>
					<Badge variant="outline">{formatLabel(event.format)}</Badge>
					{event.status === "cancelled" && (
						<Badge variant="destructive">Avlyst</Badge>
					)}
				</div>

				<h1 className="mt-5 font-bold font-display text-3xl text-heading md:text-4xl">
					{event.title}
				</h1>

				<dl className="mt-8 space-y-4 rounded-2xl border border-border bg-card p-6">
					<div>
						<dt className="font-semibold text-muted-foreground text-xs uppercase tracking-[0.16em]">
							Når
						</dt>
						<dd className="mt-1 font-medium text-heading first-letter:uppercase">
							{formatLongDate(event.startAt)}
						</dd>
						<dd className="text-muted-foreground text-sm">
							{formatTimeRange(event.startAt, event.endAt, event.allDay)}
						</dd>
					</div>

					{location && (
						<div>
							<dt className="font-semibold text-muted-foreground text-xs uppercase tracking-[0.16em]">
								Hvor
							</dt>
							<dd className="mt-1 flex items-center gap-2 font-medium text-foreground text-sm">
								{isDigital ? (
									<Video aria-hidden="true" className="h-4 w-4 text-primary" />
								) : (
									<MapPin aria-hidden="true" className="h-4 w-4 text-primary" />
								)}
								{location}
							</dd>
						</div>
					)}

					{event.price ? (
						<div>
							<dt className="font-semibold text-muted-foreground text-xs uppercase tracking-[0.16em]">
								Pris
							</dt>
							<dd className="mt-1 font-bold font-display text-heading text-xl">
								{event.price}
							</dd>
							{event.priceNote ? (
								<dd className="text-muted-foreground text-sm">
									{event.priceNote}
								</dd>
							) : null}
						</div>
					) : null}
				</dl>

				{event.description ? (
					<div className="mt-8 space-y-4 text-base text-muted-foreground leading-relaxed">
						{event.description.split(PARAGRAPH_BREAK).map((paragraph) => (
							<p key={paragraph.slice(0, 40)}>{paragraph}</p>
						))}
					</div>
				) : null}

				<div className="mt-10 flex flex-wrap items-center gap-3 border-border border-t pt-8">
					{event.registrationUrl ? (
						<a
							className={buttonClass({ size: "lg" })}
							href={event.registrationUrl}
							rel="noopener noreferrer"
							target="_blank"
						>
							Meld deg på
							<ExternalLink aria-hidden="true" className="h-4 w-4" />
						</a>
					) : (
						<Link className={buttonClass({ size: "lg" })} to="/kontakt">
							Meld interesse
						</Link>
					)}

					<AddToCalendar event={event} variant="full" />
				</div>
			</article>
		</>
	);
}
