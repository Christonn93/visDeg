import type {
	PostRow,
	SocialPostRow,
	StoryRow,
} from "@visDeg/db/schema/content";

import type {
	PostCategoryId,
	PostStatusId,
	SocialPlatformId,
	SocialSourceId,
} from "./constants";

const WHITESPACE = /\s+/;

export interface PublicPostSummary {
	authorName: string | null;
	category: PostCategoryId;
	coverImageAlt: string | null;
	coverImageUrl: string | null;
	excerpt: string;
	id: string;
	publishedAt: string | null;
	readingMinutes: number;
	slug: string;
	title: string;
}

export type PublicPost = PublicPostSummary & {
	body: string;
	seoTitle: string | null;
	seoDescription: string | null;
	updatedAt: string;
};

export interface PublicStory {
	company: string | null;
	id: string;
	imageUrl: string | null;
	name: string;
	quote: string;
	sortOrder: number;
}

export interface PublicSocialPost {
	caption: string;
	id: string;
	imageUrl: string | null;
	platform: SocialPlatformId;
	postedAt: string | null;
	url: string;
}

/** ~200 ord per minutt, minimum 1. */
export function readingMinutes(body: string): number {
	const words = body.trim().split(WHITESPACE).filter(Boolean).length;
	return Math.max(1, Math.round(words / 200));
}

export function toPostSummary(row: PostRow): PublicPostSummary {
	return {
		id: row.id,
		slug: row.slug,
		title: row.title,
		excerpt: row.excerpt,
		coverImageUrl: row.coverImageUrl,
		coverImageAlt: row.coverImageAlt,
		category: row.category as PostCategoryId,
		authorName: row.authorName,
		publishedAt: row.publishedAt?.toISOString() ?? null,
		readingMinutes: readingMinutes(row.body),
	};
}

export function toPublicPost(row: PostRow): PublicPost {
	return {
		...toPostSummary(row),
		body: row.body,
		seoTitle: row.seoTitle,
		seoDescription: row.seoDescription,
		updatedAt: row.updatedAt.toISOString(),
	};
}

export function toPublicStory(row: StoryRow): PublicStory {
	return {
		id: row.id,
		name: row.name,
		company: row.company,
		quote: row.quote,
		imageUrl: row.imageUrl,
		sortOrder: row.sortOrder,
	};
}

export function toPublicSocialPost(row: SocialPostRow): PublicSocialPost {
	return {
		id: row.id,
		platform: row.platform as SocialPlatformId,
		url: row.url,
		caption: row.caption,
		imageUrl: row.imageUrl,
		postedAt: row.postedAt?.toISOString() ?? null,
	};
}

export type ContentStatus = PostStatusId;
export type SocialSource = SocialSourceId;
