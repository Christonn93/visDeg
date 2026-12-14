import { TRPCError } from "@trpc/server";
import type { Database } from "@visDeg/db";
import { post, socialPost, story } from "@visDeg/db/schema/content";
import { and, asc, desc, eq, isNotNull, like, ne } from "drizzle-orm";
import { z } from "zod";
import {
	POST_CATEGORY_IDS,
	POST_STATUS_IDS,
	SOCIAL_PLATFORM_IDS,
} from "../content/constants";
import { contentSlug } from "../content/slug";
import {
	toPostSummary,
	toPublicPost,
	toPublicSocialPost,
	toPublicStory,
} from "../content/types";
import { adminProcedure, publicProcedure, router } from "../index";
import { allocateSlug, slugPrefix } from "../slug/allocate";

const isoDate = z
	.string()
	.refine((value) => !Number.isNaN(Date.parse(value)), "Ugyldig dato");

const publishedOnly = eq(post.status, "published");

/** Alle slugnøkler som kan kollidere med `base`, hentet i én spørring. */
async function takenSlugs(
	db: Database,
	base: string,
	ignoreId?: string
): Promise<Set<string>> {
	const rows = await db
		.select({ slug: post.slug })
		.from(post)
		.where(
			ignoreId
				? and(like(post.slug, slugPrefix(base)), ne(post.id, ignoreId))
				: like(post.slug, slugPrefix(base))
		);
	return new Set(rows.map((row) => row.slug));
}

async function uniqueSlug(
	db: Database,
	base: string,
	ignoreId?: string
): Promise<string> {
	const candidate = base || "innlegg";
	const taken = await takenSlugs(db, candidate, ignoreId);
	return allocateSlug(taken, candidate);
}

const postFields = {
	title: z.string().trim().min(2).max(200),
	slug: z.string().trim().max(120).optional(),
	excerpt: z.string().trim().max(400).default(""),
	body: z.string().max(100_000).default(""),
	coverImageUrl: z.string().url().max(600).nullable().default(null),
	coverImageAlt: z.string().trim().max(200).nullable().default(null),
	category: z.enum(POST_CATEGORY_IDS).default("aktuelt"),
	status: z.enum(POST_STATUS_IDS).default("draft"),
	publishedAt: isoDate.nullable().default(null),
	authorName: z.string().trim().max(80).nullable().default(null),
	seoTitle: z.string().trim().max(200).nullable().default(null),
	seoDescription: z.string().trim().max(300).nullable().default(null),
};

export const contentRouter = router({
	/** Paginert liste over publiserte innlegg. */
	posts: publicProcedure
		.input(
			z
				.object({
					limit: z.number().int().min(1).max(24).default(9),
					offset: z.number().int().min(0).default(0),
					category: z.enum(POST_CATEGORY_IDS).optional(),
				})
				.optional()
		)
		.query(async ({ ctx, input }) => {
			const limit = input?.limit ?? 9;
			const offset = input?.offset ?? 0;
			const category = input?.category;

			const rows = await ctx.db
				.select()
				.from(post)
				.where(
					category
						? and(publishedOnly, eq(post.category, category))
						: publishedOnly
				)
				.orderBy(desc(post.publishedAt))
				.limit(limit + 1)
				.offset(offset);

			const hasMore = rows.length > limit;
			return {
				items: rows.slice(0, limit).map(toPostSummary),
				hasMore,
			};
		}),

	latestPosts: publicProcedure
		.input(z.object({ limit: z.number().int().min(1).max(6).default(3) }))
		.query(async ({ ctx, input }) => {
			const rows = await ctx.db
				.select()
				.from(post)
				.where(publishedOnly)
				.orderBy(desc(post.publishedAt))
				.limit(input.limit);
			return rows.map(toPostSummary);
		}),

	post: publicProcedure
		.input(z.object({ slug: z.string().min(1) }))
		.query(async ({ ctx, input }) => {
			const [row] = await ctx.db
				.select()
				.from(post)
				.where(and(eq(post.slug, input.slug), publishedOnly))
				.limit(1);
			return row ? toPublicPost(row) : null;
		}),

	/** Alle slugs for sitemap og intern lenking. */
	slugs: publicProcedure.query(async ({ ctx }) => {
		const rows = await ctx.db
			.select({ slug: post.slug, updatedAt: post.updatedAt })
			.from(post)
			.where(and(publishedOnly, isNotNull(post.publishedAt)))
			.orderBy(desc(post.publishedAt));
		return rows.map((row) => ({
			slug: row.slug,
			updatedAt: row.updatedAt.toISOString(),
		}));
	}),

	stories: publicProcedure.query(async ({ ctx }) => {
		const rows = await ctx.db
			.select()
			.from(story)
			.where(eq(story.status, "published"))
			.orderBy(asc(story.sortOrder), asc(story.createdAt));
		return rows.map(toPublicStory);
	}),

	social: publicProcedure
		.input(z.object({ limit: z.number().int().min(1).max(12).default(6) }))
		.query(async ({ ctx, input }) => {
			const rows = await ctx.db
				.select()
				.from(socialPost)
				.where(eq(socialPost.status, "published"))
				.orderBy(desc(socialPost.postedAt))
				.limit(input.limit);
			return rows.map(toPublicSocialPost);
		}),
});

/* ---------------------------------- admin --------------------------------- */

function resolvePublishedAt(
	status: string,
	publishedAt: string | null | undefined
): Date | null {
	if (status !== "published") {
		return publishedAt ? new Date(publishedAt) : null;
	}
	return new Date(publishedAt ?? new Date());
}

const adminPostRouter = router({
	listAll: adminProcedure.query(async ({ ctx }) => {
		const rows = await ctx.db.select().from(post).orderBy(desc(post.updatedAt));
		return rows.map(toPublicPost);
	}),

	byId: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.query(async ({ ctx, input }) => {
			const [row] = await ctx.db
				.select()
				.from(post)
				.where(eq(post.id, input.id))
				.limit(1);
			return row ? toPublicPost(row) : null;
		}),

	create: adminProcedure
		.input(z.object(postFields))
		.mutation(async ({ ctx, input }) => {
			const id = crypto.randomUUID();
			const slug = await uniqueSlug(
				ctx.db,
				input.slug?.trim() || contentSlug(input.title)
			);
			const publishedAt = await resolvePublishedAt(
				input.status,
				input.publishedAt
			);

			const [created] = await ctx.db
				.insert(post)
				.values({ ...input, slug, publishedAt, id })
				.returning();

			if (!created) {
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Kunne ikke lagre",
				});
			}
			return toPublicPost(created);
		}),

	update: adminProcedure
		.input(
			z.object({
				id: z.string().min(1),
				values: z.object(postFields).partial(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const [existing] = await ctx.db
				.select()
				.from(post)
				.where(eq(post.id, input.id))
				.limit(1);
			if (!existing) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Fant ikke innlegget",
				});
			}

			const {
				status = existing.status,
				title: rawTitle,
				slug: rawSlug,
			} = input.values;
			const title = rawTitle ?? existing.title;
			const explicitSlug = rawSlug?.trim();
			let { slug } = existing;
			if (explicitSlug && explicitSlug !== existing.slug) {
				slug = await uniqueSlug(ctx.db, explicitSlug, input.id);
			} else if (rawTitle && !explicitSlug) {
				slug = await uniqueSlug(ctx.db, contentSlug(title), input.id);
			}

			const publishedAt = await resolvePublishedAt(
				status,
				input.values.publishedAt === undefined
					? (existing.publishedAt?.toISOString() ?? null)
					: input.values.publishedAt
			);

			const [updated] = await ctx.db
				.update(post)
				.set({ ...input.values, slug, publishedAt })
				.where(eq(post.id, input.id))
				.returning();

			return updated ? toPublicPost(updated) : null;
		}),

	remove: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.delete(post).where(eq(post.id, input.id));
			return { id: input.id };
		}),
});

const storyFields = {
	name: z.string().trim().min(2).max(120),
	company: z.string().trim().max(120).nullable().default(null),
	quote: z.string().trim().min(10).max(2000),
	imageUrl: z.string().url().max(600).nullable().default(null),
	status: z.enum(["draft", "published"]).default("draft"),
	sortOrder: z.number().int().min(0).max(999).default(0),
};

const adminStoryRouter = router({
	listAll: adminProcedure.query(async ({ ctx }) => {
		const rows = await ctx.db
			.select()
			.from(story)
			.orderBy(asc(story.sortOrder), desc(story.createdAt));
		return rows.map((row) => ({
			...toPublicStory(row),
			status: row.status as "draft" | "published",
			source: row.source,
			submittedEmail: row.submittedEmail,
			createdAt: row.createdAt.toISOString(),
		}));
	}),

	create: adminProcedure
		.input(z.object(storyFields))
		.mutation(async ({ ctx, input }) => {
			const [created] = await ctx.db
				.insert(story)
				.values({ ...input, id: crypto.randomUUID() })
				.returning();
			if (!created) {
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Kunne ikke lagre",
				});
			}
			return toPublicStory(created);
		}),

	update: adminProcedure
		.input(
			z.object({
				id: z.string().min(1),
				values: z.object(storyFields).partial(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const [updated] = await ctx.db
				.update(story)
				.set(input.values)
				.where(eq(story.id, input.id))
				.returning();
			return updated ? toPublicStory(updated) : null;
		}),

	remove: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.delete(story).where(eq(story.id, input.id));
			return { id: input.id };
		}),
});

const socialFields = {
	platform: z.enum(SOCIAL_PLATFORM_IDS).default("instagram"),
	url: z.string().url().max(600),
	caption: z.string().trim().max(1200).default(""),
	imageUrl: z.string().url().max(600).nullable().default(null),
	postedAt: isoDate.nullable().default(null),
	status: z.enum(["draft", "published"]).default("draft"),
};

const adminSocialRouter = router({
	listAll: adminProcedure.query(async ({ ctx }) => {
		const rows = await ctx.db
			.select()
			.from(socialPost)
			.orderBy(desc(socialPost.postedAt), desc(socialPost.createdAt));
		return rows.map((row) => ({
			...toPublicSocialPost(row),
			status: row.status as "draft" | "published",
			source: row.source,
		}));
	}),

	create: adminProcedure
		.input(z.object(socialFields))
		.mutation(async ({ ctx, input }) => {
			const [created] = await ctx.db
				.insert(socialPost)
				.values({
					...input,
					id: crypto.randomUUID(),
					postedAt: input.postedAt ? new Date(input.postedAt) : new Date(),
					source: "manual",
				})
				.returning();
			if (!created) {
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Kunne ikke lagre",
				});
			}
			return toPublicSocialPost(created);
		}),

	update: adminProcedure
		.input(
			z.object({
				id: z.string().min(1),
				values: z.object(socialFields).partial(),
			})
		)
		.mutation(async ({ ctx, input }) => {
			const { postedAt, ...rest } = input.values;
			const [updated] = await ctx.db
				.update(socialPost)
				.set({
					...rest,
					...(postedAt === undefined
						? {}
						: { postedAt: postedAt ? new Date(postedAt) : null }),
				})
				.where(eq(socialPost.id, input.id))
				.returning();
			return updated ? toPublicSocialPost(updated) : null;
		}),

	remove: adminProcedure
		.input(z.object({ id: z.string().min(1) }))
		.mutation(async ({ ctx, input }) => {
			await ctx.db.delete(socialPost).where(eq(socialPost.id, input.id));
			return { id: input.id };
		}),
});

export const adminContentRouter = router({
	posts: adminPostRouter,
	stories: adminStoryRouter,
	social: adminSocialRouter,
});
