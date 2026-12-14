import { TRPCError } from "@trpc/server";
import { post, type socialPost, story } from "@visDeg/db/schema/content";
import { event } from "@visDeg/db/schema/event";
import {
	TestimonialNotificationEmail,
	testimonialNotificationText,
} from "@visDeg/resend";
import { z } from "zod";
import { isRateLimited } from "../contact/rate-limit";
import { seedContent } from "../content/seed";
import { adminProcedure, publicProcedure, router } from "../index";

const MIN_FILL_MS = 3000;
const REVIEW_URL = "https://visdeg.no/admin/fortellinger";

const submitInput = z.object({
	name: z.string().trim().min(2).max(120),
	company: z.string().trim().max(120).optional().or(z.literal("")),
	quote: z.string().trim().min(10).max(2000),
	email: z.string().trim().email().max(160).optional().or(z.literal("")),
	/** Samtykke til publisering med navn og bedrift. */
	consent: z.literal(true),
	/** Honeypot – skal være tom. */
	hpField: z.string().max(200).optional(),
	startedAt: z.number().int().nonnegative().optional(),
});

const SILENT_SUCCESS = { ok: true } as const;

export const testimonialRouter = router({
	submit: publicProcedure
		.input(submitInput)
		.mutation(async ({ ctx, input }) => {
			if (input.hpField && input.hpField.trim().length > 0) {
				return SILENT_SUCCESS;
			}
			if (
				input.startedAt !== undefined &&
				Date.now() - input.startedAt < MIN_FILL_MS
			) {
				return SILENT_SUCCESS;
			}

			if (isRateLimited(`testimonial:${ctx.clientIp}`)) {
				throw new TRPCError({
					code: "TOO_MANY_REQUESTS",
					message:
						"Du har sendt inn flere historier på kort tid. Prøv igjen om litt.",
				});
			}

			const company = input.company?.trim() || null;
			const email = input.email?.trim() || null;

			await ctx.db.insert(story).values({
				id: crypto.randomUUID(),
				name: input.name,
				company,
				quote: input.quote,
				imageUrl: null,
				status: "draft",
				sortOrder: 999,
				source: "customer",
				submittedEmail: email,
			});

			// Historien er lagret uansett – varselet er bare en bekvemmelighet.
			if (ctx.mail) {
				try {
					const receivedAt = new Intl.DateTimeFormat("nb-NO", {
						dateStyle: "long",
						timeStyle: "short",
						timeZone: "Europe/Oslo",
					}).format(new Date());

					await ctx.mail.client.send({
						from: ctx.mail.from,
						to: ctx.mail.to,
						replyTo: email ?? undefined,
						subject: `Ny kundehistorie fra ${input.name} – til godkjenning`,
						react: TestimonialNotificationEmail({
							name: input.name,
							company,
							email,
							quote: input.quote,
							receivedAt,
							reviewUrl: REVIEW_URL,
						}),
						text: testimonialNotificationText({
							name: input.name,
							company,
							email,
							quote: input.quote,
							receivedAt,
						}),
					});
				} catch (error) {
					console.error("Kundehistorie: varsel feilet", error);
				}
			}

			return SILENT_SUCCESS;
		}),
});

export const adminSeedRouter = router({
	/** Hvilke tabeller som er tomme – styrer om knappen vises. */
	status: adminProcedure.query(async ({ ctx }) => {
		const empty = async (
			table: typeof post | typeof story | typeof socialPost | typeof event
		) => {
			const rows = await ctx.db.select({ id: table.id }).from(table).limit(1);
			return rows.length === 0;
		};

		const [posts, stories, events] = await Promise.all([
			empty(post),
			empty(story),
			empty(event),
		]);

		return {
			emptyPosts: posts,
			emptyStories: stories,
			emptyEvents: events,
			hasAnyEmpty: posts || stories || events,
		};
	}),

	run: adminProcedure.mutation(async ({ ctx }) => seedContent(ctx.db)),
});
