import {
	index,
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";

/** Nyhetsartikler og blogginnlegg. Innhold er markdown. */
export const post = sqliteTable(
	"post",
	{
		id: text("id").primaryKey(),
		slug: text("slug").notNull(),
		title: text("title").notNull(),
		excerpt: text("excerpt").notNull().default(""),
		/** Markdown. Rendres trygt, uten rå HTML. */
		body: text("body").notNull().default(""),
		coverImageUrl: text("cover_image_url"),
		coverImageAlt: text("cover_image_alt"),
		/** aktuelt | tips | kundehistorie | kampanje */
		category: text("category").notNull().default("aktuelt"),
		status: text("status").notNull().default("draft"),
		publishedAt: integer("published_at", { mode: "timestamp_ms" }),
		authorName: text("author_name"),
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("post_slug_unique").on(table.slug),
		index("post_status_idx").on(table.status),
		index("post_published_at_idx").on(table.publishedAt),
	]
);

/** Kundehistorier og sitater. Vises på forsiden. */
export const story = sqliteTable(
	"story",
	{
		id: text("id").primaryKey(),
		name: text("name").notNull(),
		company: text("company"),
		quote: text("quote").notNull(),
		imageUrl: text("image_url"),
		status: text("status").notNull().default("draft"),
		sortOrder: integer("sort_order").notNull().default(0),
		/** admin | customer – kundenes historier må godkjennes før publisering. */
		source: text("source").notNull().default("admin"),
		/** E-post fra kunden som sendte inn, for oppfølging. Vises aldri offentlig. */
		submittedEmail: text("submitted_email"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("story_status_idx").on(table.status),
		index("story_sort_order_idx").on(table.sortOrder),
	]
);

/**
 * Innlegg fra Instagram og Facebook. Fase 1 legges de inn manuelt; fase 2
 * fylles tabellen av en cron-jobb mot Meta Graph API (`source`/`externalId`).
 */
export const socialPost = sqliteTable(
	"social_post",
	{
		id: text("id").primaryKey(),
		platform: text("platform").notNull().default("instagram"),
		url: text("url").notNull(),
		caption: text("caption").notNull().default(""),
		imageUrl: text("image_url"),
		postedAt: integer("posted_at", { mode: "timestamp_ms" }),
		status: text("status").notNull().default("draft"),
		/** manual | instagram | facebook */
		source: text("source").notNull().default("manual"),
		externalId: text("external_id"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		index("social_post_status_idx").on(table.status),
		index("social_post_posted_at_idx").on(table.postedAt),
	]
);

export type PostRow = typeof post.$inferSelect;
export type NewPostRow = typeof post.$inferInsert;
export type StoryRow = typeof story.$inferSelect;
export type SocialPostRow = typeof socialPost.$inferSelect;
