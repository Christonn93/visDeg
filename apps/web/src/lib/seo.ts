import { stripTrailingSlash } from "@visDeg/api/text/url";
export const SITE_URL = "https://visdeg.no";
export const SITE_NAME = "VisDEG";
export const SITE_LOCALE = "nb_NO";

export const DEFAULT_DESCRIPTION =
	"Hjelp, læring og fellesskap for gründere og små bedrifter i Sandefjord. Med oss som markedsføringsmakker får du mer tid til det du brenner for.";

export const OG_IMAGE = {
	url: `${SITE_URL}/og/visdeg-og.png`,
	width: 1200,
	height: 630,
	alt: "VisDEG – Din markedsføringsmakker i Sandefjord",
} as const;

export interface PageSeo {
	description: string;
	/** Overstyr delingsbilde. Må være absolutt URL. */
	image?: { url: string; width?: number; height?: number; alt: string };
	modifiedTime?: string;
	noindex?: boolean;
	/** Absolutt sti, f.eks. "/tjenester". Brukes til canonical og og:url. */
	path: string;
	publishedTime?: string;
	/** Unik tittel per side. Sidenavn først, merkenavn sist. */
	title: string;
	type?: "website" | "article";
}

export function canonicalUrl(path: string): string {
	const normalized = path.startsWith("/") ? path : `/${path}`;
	if (normalized === "/") {
		return `${SITE_URL}/`;
	}
	return `${SITE_URL}${stripTrailingSlash(normalized)}`;
}

/**
 * Én kilde for tittel, beskrivelse, canonical og delingsmetadata.
 * Brukes i hver rutes `head()`.
 */
export function seoHead({
	title,
	description,
	path,
	image = OG_IMAGE,
	type = "website",
	noindex = false,
	publishedTime,
	modifiedTime,
}: PageSeo) {
	const url = canonicalUrl(path);
	const absoluteImage = image.url.startsWith("http")
		? image.url
		: `${SITE_URL}${image.url}`;

	const meta: Record<string, string>[] = [
		{ title },
		{ name: "description", content: description },
		{
			name: "robots",
			content: noindex
				? "noindex, nofollow"
				: "index, follow, max-image-preview:large, max-snippet:-1",
		},
		{ property: "og:type", content: type },
		{ property: "og:site_name", content: SITE_NAME },
		{ property: "og:locale", content: SITE_LOCALE },
		{ property: "og:title", content: title },
		{ property: "og:description", content: description },
		{ property: "og:url", content: url },
		{ property: "og:image", content: absoluteImage },
		{ property: "og:image:alt", content: image.alt },
		{ name: "twitter:card", content: "summary_large_image" },
		{ name: "twitter:title", content: title },
		{ name: "twitter:description", content: description },
		{ name: "twitter:image", content: absoluteImage },
	];

	if (image.width) {
		meta.push({ property: "og:image:width", content: String(image.width) });
	}
	if (image.height) {
		meta.push({ property: "og:image:height", content: String(image.height) });
	}
	if (publishedTime) {
		meta.push({ property: "article:published_time", content: publishedTime });
	}
	if (modifiedTime) {
		meta.push({ property: "article:modified_time", content: modifiedTime });
	}

	return {
		meta,
		links: [{ rel: "canonical", href: url }],
	};
}
