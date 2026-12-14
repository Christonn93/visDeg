/**
 * Unik slug uten spørring per forsøk.
 *
 * Vi henter alle kollisjonskandidater med én spørring, og fordeler navnene i
 * minnet. Det gir samme resultat som å prøve seg fram, men koster én
 * databaserundtur i stedet for opptil hundre.
 */

const MAX_ATTEMPTS = 100;

/** Første ledige navn: `base`, `base-2`, `base-3` … */
export function allocateSlug(taken: Set<string>, base: string): string {
	if (!taken.has(base)) {
		taken.add(base);
		return base;
	}

	for (let attempt = 2; attempt < MAX_ATTEMPTS; attempt += 1) {
		const candidate = `${base}-${attempt}`;
		if (!taken.has(candidate)) {
			taken.add(candidate);
			return candidate;
		}
	}

	throw new Error(`Kunne ikke lage en unik URL for «${base}»`);
}

/** Prefiks som fanger alle varianter av en base, inkludert `-2`, `-3` … */
export function slugPrefix(base: string): string {
	return `${base}%`;
}
