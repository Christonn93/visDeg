import { createFileRoute } from "@tanstack/react-router";
import { stripTrailingSlash } from "@visDeg/api/text/url";
import { ENV } from "@/env.public";

/**
 * Sitemap på nettstedets eget domene. Innholdet genereres i server-workeren
 * (den har databasetilgang) og speiles hit, slik at Google og Search Console
 * finner den på visdeg.no.
 */
export const Route = createFileRoute("/sitemap")({
	server: {
		handlers: {
			GET: async () => {
				const url = `${stripTrailingSlash(ENV.VITE_SERVER_URL)}/sitemap.xml`;
				try {
					const response = await fetch(url);
					if (!response.ok) {
						throw new Error(`Sitemap svarte ${response.status}`);
					}
					const xml = await response.text();
					return new Response(xml, {
						headers: {
							"content-type": "application/xml; charset=utf-8",
							"cache-control": "public, max-age=900",
						},
					});
				} catch (error) {
					console.error("Kunne ikke hente sitemap", error);
					return new Response("Sitemap er midlertidig utilgjengelig", {
						status: 503,
						headers: { "content-type": "text/plain; charset=utf-8" },
					});
				}
			},
		},
	},
});
