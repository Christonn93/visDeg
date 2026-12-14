import type { Database } from "@visDeg/db";
import { post } from "@visDeg/db/schema/content";
import { and, desc, eq, isNotNull } from "drizzle-orm";

/**
 * Slugs og oppdateringstid for publiserte innlegg. Brukes av sitemapen, som
 * kjører i server-workeren og ikke skal kjenne til spørringene selv.
 */
export async function listPublishedPostSlugs(
	db: Database
): Promise<{ slug: string; updatedAt: string }[]> {
	const rows = await db
		.select({ slug: post.slug, updatedAt: post.updatedAt })
		.from(post)
		.where(and(eq(post.status, "published"), isNotNull(post.publishedAt)))
		.orderBy(desc(post.publishedAt));

	return rows.map((row) => ({
		slug: row.slug,
		updatedAt: row.updatedAt.toISOString(),
	}));
}
