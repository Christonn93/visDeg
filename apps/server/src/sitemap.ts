import type { PublicEvent } from "@visDeg/api/calendar/types";
import { stripTrailingSlash } from "@visDeg/api/text/url";

export const PUBLIC_PATHS = [
	{ path: "/", priority: "1.0", changefreq: "weekly" },
	{ path: "/tjenester", priority: "0.9", changefreq: "monthly" },
	{ path: "/aktuelt", priority: "0.8", changefreq: "weekly" },
	{ path: "/events", priority: "0.9", changefreq: "daily" },
	{ path: "/om-oss", priority: "0.8", changefreq: "monthly" },
	{ path: "/lokalene", priority: "0.8", changefreq: "monthly" },
	{ path: "/kontakt", priority: "0.8", changefreq: "yearly" },
	{ path: "/personvern", priority: "0.2", changefreq: "yearly" },
	{ path: "/del-din-historie", priority: "0.5", changefreq: "yearly" },
	{ path: "/cookies", priority: "0.2", changefreq: "yearly" },
] as const;

function escapeXml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&apos;");
}

export interface SitemapOptions {
	now?: Date;
	siteUrl: string;
}

/**
 * Sitemap fra DB: faste sider + publiserte, kommende arrangementer.
 * Utgåtte arrangementer faller bort automatisk fordi de ikke er i listen.
 */
export interface SitemapPost {
	slug: string;
	updatedAt: string;
}

export function buildSitemap(
	events: readonly PublicEvent[],
	{
		siteUrl,
		now = new Date(),
		posts = [],
	}: SitemapOptions & { posts?: readonly SitemapPost[] }
): string {
	const base = stripTrailingSlash(siteUrl);
	const today = now.toISOString().slice(0, 10);

	const urls = [
		...PUBLIC_PATHS.map((entry) => ({
			loc: `${base}${entry.path === "/" ? "/" : entry.path}`,
			lastmod: today,
			changefreq: entry.changefreq,
			priority: entry.priority,
		})),
		...posts.map((post) => ({
			loc: `${base}/aktuelt/${post.slug}`,
			lastmod: post.updatedAt.slice(0, 10),
			changefreq: "monthly" as const,
			priority: "0.6",
		})),
		...events.map((event) => ({
			loc: `${base}/events/${event.slug}`,
			lastmod: event.startAt.slice(0, 10),
			changefreq: "monthly" as const,
			priority: "0.6",
		})),
	];

	const body = urls
		.map((url) =>
			[
				"  <url>",
				`    <loc>${escapeXml(url.loc)}</loc>`,
				`    <lastmod>${url.lastmod}</lastmod>`,
				`    <changefreq>${url.changefreq}</changefreq>`,
				`    <priority>${url.priority}</priority>`,
				"  </url>",
			].join("\n")
		)
		.join("\n");

	return [
		'<?xml version="1.0" encoding="UTF-8"?>',
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
		body,
		"</urlset>",
		"",
	].join("\n");
}
