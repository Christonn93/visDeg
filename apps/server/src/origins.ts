/**
 * CORS-oppsett. `CORS_ORIGIN` er en kommaseparert liste og støtter `*` som
 * jokertegn, f.eks. `https://visdeg-web-*.christopher-c02.workers.dev`.
 *
 * Vi trenger jokertegn fordi Alchemy gir hver deploy et nytt workers.dev-navn.
 * Uten det vil nettleseren få nettverksfeil mot API-et hver gang.
 */
export function parseOrigins(value: string | undefined): string[] {
	return (value ?? "")
		.split(",")
		.map((origin) => origin.trim())
		.filter(Boolean);
}

function escapeForRegExp(value: string): string {
	return value.replace(/[.+?^${}()|[\]\\]/g, "\\$&");
}

const patternCache = new Map<string, RegExp>();

function patternToRegExp(pattern: string): RegExp {
	const cached = patternCache.get(pattern);
	if (cached) {
		return cached;
	}
	const source = `^${escapeForRegExp(pattern).replaceAll("*", ".*")}$`;
	const compiled = new RegExp(source, "i");
	patternCache.set(pattern, compiled);
	return compiled;
}

export function isAllowedOrigin(
	origin: string | undefined,
	allowedPatterns: readonly string[]
): boolean {
	if (!origin) {
		return false;
	}
	return allowedPatterns.some((pattern) =>
		patternToRegExp(pattern).test(origin)
	);
}
