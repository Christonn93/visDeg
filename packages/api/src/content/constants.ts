export const POST_CATEGORY_IDS = [
	"aktuelt",
	"tips",
	"kundehistorie",
	"kampanje",
] as const;

export type PostCategoryId = (typeof POST_CATEGORY_IDS)[number];

export const POST_CATEGORY_LABELS: Readonly<Record<PostCategoryId, string>> = {
	aktuelt: "Aktuelt",
	tips: "Tips",
	kundehistorie: "Kundehistorie",
	kampanje: "Kampanje",
};

export const POST_STATUS_IDS = ["draft", "published"] as const;
export type PostStatusId = (typeof POST_STATUS_IDS)[number];

export const POST_STATUS_LABELS: Readonly<Record<PostStatusId, string>> = {
	draft: "Utkast",
	published: "Publisert",
};

export const SOCIAL_PLATFORM_IDS = ["instagram", "facebook"] as const;
export type SocialPlatformId = (typeof SOCIAL_PLATFORM_IDS)[number];

export const SOCIAL_PLATFORM_LABELS: Readonly<
	Record<SocialPlatformId, string>
> = {
	instagram: "Instagram",
	facebook: "Facebook",
};

export const SOCIAL_SOURCE_IDS = ["manual", "instagram", "facebook"] as const;
export type SocialSourceId = (typeof SOCIAL_SOURCE_IDS)[number];

export function categoryLabel(id: string): string {
	return POST_CATEGORY_LABELS[id as PostCategoryId] ?? id;
}

export function platformLabel(id: string): string {
	return SOCIAL_PLATFORM_LABELS[id as SocialPlatformId] ?? id;
}
