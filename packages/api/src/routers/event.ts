import { event } from "@visDeg/db/schema/event";
import { and, asc, desc, eq } from "drizzle-orm";
import { z } from "zod";

import { createEvent, createEventSeries, updateEvent } from "../calendar/admin";
import {
	EVENT_CATEGORY_IDS,
	EVENT_FORMAT_IDS,
	EVENT_STATUS_IDS,
} from "../calendar/constants";
import { loadEventBySlug, loadPublicEvents } from "../calendar/source";
import { toPublicEvent } from "../calendar/types";
import { adminProcedure, publicProcedure, router } from "../index";

const isoDate = z
	.string()
	.refine((value) => !Number.isNaN(Date.parse(value)), "Ugyldig dato");

const filterInput = {
	from: isoDate.optional(),
	to: isoDate.optional(),
	categories: z.array(z.enum(EVENT_CATEGORY_IDS)).optional(),
	formats: z.array(z.enum(EVENT_FORMAT_IDS)).optional(),
	limit: z.number().int().positive().max(200).optional(),
};

export const eventRouter = router({
	/** Offentlig liste: kun publiserte, kommende arrangementer. */
	list: publicProcedure
		.input(z.object(filterInput).optional())
		.query(async ({ ctx, input }) =>
			loadPublicEvents(ctx.db, ctx.calendar, {
				from: input?.from ? new Date(input.from) : undefined,
				to: input?.to ? new Date(input.to) : undefined,
				filters: {
					categories: input?.categories,
					formats: input?.formats,
				},
				limit: input?.limit,
			})
		),

	upcoming: publicProcedure
		.input(z.object({ limit: z.number().int().positive().max(50).default(3) }))
		.query(async ({ ctx, input }) =>
			loadPublicEvents(ctx.db, ctx.calendar, { limit: input.limit })
		),

	bySlug: publicProcedure
		.input(z.object({ slug: z.string().min(1) }))
		.query(async ({ ctx, input }) =>
			loadEventBySlug(ctx.db, ctx.calendar, input.slug)
		),
});

const baseFields = {
	title: z.string().min(1).max(200),
	description: z.string().max(10_000).default(""),
	category: z.enum(EVENT_CATEGORY_IDS).default("annet"),
	format: z.enum(EVENT_FORMAT_IDS).default("fysisk"),
	locationName: z.string().max(200).nullable().default(null),
	locationAddress: z.string().max(300).nullable().default(null),
	startAt: isoDate,
	endAt: isoDate,
	allDay: z.boolean().default(false),
	timezone: z.string().max(60).default("Europe/Oslo"),
	price: z.string().max(60).nullable().default(null),
	priceNote: z.string().max(200).nullable().default(null),
	registrationUrl: z.string().url().max(500).nullable().default(null),
	capacity: z.number().int().positive().nullable().default(null),
	status: z.enum(EVENT_STATUS_IDS).default("draft"),
};

export const adminEventRouter = router({
	/** Alt, inkludert utkast, avlyste og historiske arrangementer. */
	listAll: adminProcedure
		.input(
			z
				.object({
					search: z.string().max(100).optional(),
					status: z.enum(EVENT_STATUS_IDS).optional(),
					limit: z.number().int().positive().max(500).default(200),
				})
				.optional()
		)
		.query(async ({ ctx, input }) => {
			const rows = await ctx.db
				.select()
				.from(event)
				.where(input?.status ? eq(event.status, input.status) : undefined)
				.orderBy(desc(event.startAt))
				.limit(input?.limit ?? 200);

			const search = input?.search?.trim().toLowerCase();
			const filtered = search
				? rows.filter((row) => row.title.toLowerCase().includes(search))
				: rows;

			return filtered.map(toPublicEvent);
		}),

	byId: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.query(async ({ ctx, input }) => {
			const [row] = await ctx.db
				.select()
				.from(event)
				.where(eq(event.id, input.id))
				.limit(1);
			return row ? toPublicEvent(row) : null;
		}),

	create: adminProcedure
		.input(z.object(baseFields))
		.mutation(async ({ ctx, input }) => createEvent(ctx.db, input)),

	update: adminProcedure
		.input(
			z.object({
				id: z.string().min(1),
				values: z.object(baseFields).partial(),
			})
		)
		.mutation(async ({ ctx, input }) =>
			updateEvent(ctx.db, input.id, input.values)
		),

	setStatus: adminProcedure
		.input(
			z.object({
				id: z.string().min(1),
				status: z.enum(EVENT_STATUS_IDS),
			})
		)
		.mutation(async ({ ctx, input }) =>
			updateEvent(ctx.db, input.id, { status: input.status })
		),

	remove: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.delete(event).where(eq(event.id, input.id));
			return { id: input.id };
		}),

	/** Oppretter en hel serie med konkrete forekomster i én operasjon. */
	createSeries: adminProcedure
		.input(
			z.object({
				values: z.object(baseFields),
				recurrence: z.object({
					frequency: z.enum(["weekly", "biweekly", "monthly"]),
					count: z.number().int().min(1).max(52),
				}),
			})
		)
		.mutation(async ({ ctx, input }) =>
			createEventSeries(ctx.db, input.values, input.recurrence)
		),

	/** Avlys eller slett alle fremtidige forekomster i en serie. */
	cancelSeries: adminProcedure
		.input(z.object({ seriesId: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			const rows = await ctx.db
				.select()
				.from(event)
				.where(and(eq(event.seriesId, input.seriesId)))
				.orderBy(asc(event.startAt));

			await ctx.db
				.update(event)
				.set({ status: "cancelled" })
				.where(eq(event.seriesId, input.seriesId));

			return { updated: rows.length };
		}),
});
