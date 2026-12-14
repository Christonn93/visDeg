/**
 * Samtykke etter ekomloven § 3-15. Lagres lokalt med versjon og tidspunkt, slik
 * at et nytt samtykke kan kreves når tjenestene endrer seg.
 *
 * Alt er avslått som standard. Ingenting ikke-nødvendig lastes før brukeren
 * aktivt har sagt ja.
 */

export const CONSENT_STORAGE_KEY = "visdeg-consent";

/** Øk denne når kategoriene eller leverandørene endres vesentlig. */
export const CONSENT_VERSION = 1;

export const CONSENT_CATEGORIES = ["analytics", "marketing", "embeds"] as const;

export type ConsentCategory = (typeof CONSENT_CATEGORIES)[number];

export type ConsentChoices = Record<ConsentCategory, boolean>;

export interface ConsentRecord {
	choices: ConsentChoices;
	updatedAt: string;
	version: number;
}

export const DENY_ALL: ConsentChoices = {
	analytics: false,
	marketing: false,
	embeds: false,
};

export const ALLOW_ALL: ConsentChoices = {
	analytics: true,
	marketing: true,
	embeds: true,
};

const listeners = new Set<() => void>();
let cached: ConsentRecord | null = null;
let hydrated = false;

function isBrowser(): boolean {
	return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

function isValid(value: unknown): value is ConsentRecord {
	if (typeof value !== "object" || value === null) {
		return false;
	}
	const candidate = value as Partial<ConsentRecord>;
	if (
		typeof candidate.version !== "number" ||
		typeof candidate.updatedAt !== "string" ||
		typeof candidate.choices !== "object" ||
		candidate.choices === null
	) {
		return false;
	}
	return CONSENT_CATEGORIES.every(
		(category) => typeof candidate.choices?.[category] === "boolean"
	);
}

function notify() {
	for (const listener of listeners) {
		listener();
	}
}

export function readConsent(): ConsentRecord | null {
	if (!isBrowser()) {
		return null;
	}
	if (hydrated) {
		return cached;
	}
	hydrated = true;
	try {
		const raw = localStorage.getItem(CONSENT_STORAGE_KEY);
		if (!raw) {
			cached = null;
			return null;
		}
		const parsed: unknown = JSON.parse(raw);
		// Gammel versjon = nytt samtykke kreves.
		cached =
			isValid(parsed) && parsed.version === CONSENT_VERSION ? parsed : null;
		return cached;
	} catch {
		cached = null;
		return null;
	}
}

export function saveConsent(choices: ConsentChoices): ConsentRecord {
	const record: ConsentRecord = {
		version: CONSENT_VERSION,
		updatedAt: new Date().toISOString(),
		choices,
	};

	if (isBrowser()) {
		try {
			localStorage.setItem(CONSENT_STORAGE_KEY, JSON.stringify(record));
		} catch {
			// Privat modus e.l. – samtykket gjelder bare denne økten.
		}
	}

	cached = record;
	hydrated = true;
	notify();
	return record;
}

export function acceptAll(): ConsentRecord {
	return saveConsent(ALLOW_ALL);
}

export function denyAll(): ConsentRecord {
	return saveConsent(DENY_ALL);
}

export function withdrawConsent(): void {
	if (isBrowser()) {
		try {
			localStorage.removeItem(CONSENT_STORAGE_KEY);
		} catch {
			// ignorer
		}
	}
	cached = null;
	hydrated = true;
	notify();
}

export function subscribeConsent(listener: () => void): () => void {
	listeners.add(listener);
	return () => {
		listeners.delete(listener);
	};
}

export function hasConsent(
	category: ConsentCategory,
	record: ConsentRecord | null = readConsent()
): boolean {
	return record?.choices[category] === true;
}
