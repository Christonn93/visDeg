import { SITE_NAME, SITE_URL } from "./seo";

/**
 * NAP-opplysninger (navn, adresse, telefon). Må være identiske i footer,
 * kontaktsiden, JSON-LD og Google Business Profile – ellers svekkes
 * lokal SEO. Telefonnummer er hentet fra visdeg.no, adressen er
 * Hinderveien 5B, 3223 Sandefjord (verifisert mot adressesøk).
 */
export const BUSINESS = {
	name: SITE_NAME,
	legalName: "Best You Communication AS",
	streetAddress: "Hinderveien 5B",
	postalCode: "3223",
	city: "Sandefjord",
	country: "NO",
	email: "post@visdeg.no",
	phone: "+4797124591",
	phoneDisplay: "971 24 59 1",
	url: SITE_URL,
} as const;

export const SOCIAL_PROFILES = [
	"https://www.facebook.com/profile.php?id=61563852100587",
	"https://www.instagram.com/visdeg.no/",
] as const;

export interface JsonLdScript {
	children: string;
	type: "application/ld+json";
}

export function jsonLdScript(data: unknown): JsonLdScript {
	return {
		type: "application/ld+json",
		children: JSON.stringify(data),
	};
}

/**
 * Organisasjon + lokalt forretningssted. Sendes på alle sider, slik at
 * kunnskapsgrafen får navn, adresse og nettsted uansett hvilken side som
 * indekseres først.
 */
export function organizationGraph(): unknown {
	const organizationId = `${SITE_URL}/#organization`;
	const localBusinessId = `${SITE_URL}/#localbusiness`;

	const address = {
		"@type": "PostalAddress",
		streetAddress: BUSINESS.streetAddress,
		postalCode: BUSINESS.postalCode,
		addressLocality: BUSINESS.city,
		addressCountry: BUSINESS.country,
	};

	return {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "Organization",
				"@id": organizationId,
				name: BUSINESS.name,
				legalName: BUSINESS.legalName,
				url: SITE_URL,
				email: BUSINESS.email,
				telephone: BUSINESS.phone,
				sameAs: [...SOCIAL_PROFILES],
				logo: {
					"@type": "ImageObject",
					url: `${SITE_URL}/og/visdeg-og.png`,
					width: 1200,
					height: 630,
				},
				address,
			},
			{
				"@type": "LocalBusiness",
				"@id": localBusinessId,
				name: BUSINESS.name,
				url: SITE_URL,
				email: BUSINESS.email,
				telephone: BUSINESS.phone,
				parentOrganization: { "@id": organizationId },
				address,
				areaServed: { "@type": "City", name: BUSINESS.city },
				knowsLanguage: ["nb", "en"],
				priceRange: "$$",
			},
		],
	};
}

export interface Crumb {
	name: string;
	path: string;
}

export function breadcrumbList(crumbs: readonly Crumb[]): unknown {
	return {
		"@context": "https://schema.org",
		"@type": "BreadcrumbList",
		itemListElement: crumbs.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: crumb.name,
			item: `${SITE_URL}${crumb.path === "/" ? "/" : crumb.path}`,
		})),
	};
}

export interface FaqItem {
	answer: string;
	question: string;
}

export function faqPage(items: readonly FaqItem[]): unknown {
	return {
		"@context": "https://schema.org",
		"@type": "FAQPage",
		mainEntity: items.map((item) => ({
			"@type": "Question",
			name: item.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: item.answer,
			},
		})),
	};
}

/**
 * Scripts for en rutes `head()`. Organisasjonen tas alltid med, fordi en
 * barnerute som setter `scripts` erstatter rotens liste.
 */
export function pageStructuredData(...items: unknown[]): JsonLdScript[] {
	return [jsonLdScript(organizationGraph()), ...items.map(jsonLdScript)];
}
