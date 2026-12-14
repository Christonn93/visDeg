import { createFileRoute } from "@tanstack/react-router";
import {
	EVENT_CATEGORY_IDS,
	EVENT_FORMAT_IDS,
} from "@visDeg/api/calendar/constants";
import { z } from "zod";
import { PageHero } from "@/components/page-hero";
import {
	EventsBrowser,
	type EventsSearch,
} from "@/components/sections/events-browser.section";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { seoHead } from "@/lib/seo";
import { breadcrumbList, pageStructuredData } from "@/lib/structured-data";

const searchSchema = z.object({
	visning: z.enum(["liste", "maned"]).optional().catch(undefined),
	kategori: z.enum(EVENT_CATEGORY_IDS).optional().catch(undefined),
	format: z.enum(EVENT_FORMAT_IDS).optional().catch(undefined),
	maaned: z
		.string()
		.regex(/^\d{4}-\d{2}$/)
		.optional()
		.catch(undefined),
	dag: z
		.string()
		.regex(/^\d{4}-\d{2}-\d{2}$/)
		.optional()
		.catch(undefined),
});

export const Route = createFileRoute("/events")({
	validateSearch: searchSchema,
	loader: async ({ context }) =>
		context.queryClient.ensureQueryData(
			context.trpc.event.list.queryOptions({ limit: 200 })
		),
	head: () => ({
		...seoHead({
			title: "Kalender og arrangementer – VisDEG",
			description:
				"Markedsføringsmandager, innholdsdager, workshops og makkerlunsjer i Sandefjord. Se hva som skjer hos VisDEG – fysisk og digitalt.",
			path: "/events",
		}),
		scripts: pageStructuredData(breadcrumbList(BREADCRUMBS.events)),
	}),
	component: EventsPage,
});

function EventsPage() {
	const events = Route.useLoaderData();
	const search = Route.useSearch();
	const navigate = Route.useNavigate();

	function change(patch: Partial<EventsSearch>) {
		navigate({
			search: (previous) => ({ ...previous, ...patch }),
			replace: true,
		});
	}

	function reset() {
		navigate({ search: {}, replace: true });
	}

	return (
		<>
			<PageHero
				eyebrow="Kalender"
				title={
					<>
						Hva skjer hos <span className="text-primary">VisDEG</span>
					</>
				}
			>
				Markedsføringsmandager, innholdsdager, workshops og makkerlunsjer. Alt
				du kan bli med på – fysisk i Sandefjord eller digitalt hjemmefra.
			</PageHero>
			<EventsBrowser
				events={events}
				onChange={change}
				onReset={reset}
				search={search}
			/>
		</>
	);
}
