/**
 * Sjekker samtykkelogikken uten nettleser. Kjøres med `bun run check:consent`.
 */
import {
	ALLOW_ALL,
	acceptAll,
	CONSENT_STORAGE_KEY,
	CONSENT_VERSION,
	DENY_ALL,
	denyAll,
	hasConsent,
	readConsent,
	saveConsent,
	subscribeConsent,
} from "../src/lib/consent";

const store = new Map<string, string>();
const localStorageStub = {
	getItem: (key: string) => store.get(key) ?? null,
	setItem: (key: string, value: string) => {
		store.set(key, value);
	},
	removeItem: (key: string) => {
		store.delete(key);
	},
	clear: () => store.clear(),
	key: (index: number) => [...store.keys()][index] ?? null,
	get length() {
		return store.size;
	},
};

Object.defineProperty(globalThis, "window", {
	value: globalThis,
	configurable: true,
});
Object.defineProperty(globalThis, "localStorage", {
	value: localStorageStub,
	configurable: true,
});

let failures = 0;
function check(name: string, actual: unknown, expected: unknown) {
	if (JSON.stringify(actual) === JSON.stringify(expected)) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(
			`FAIL ${name}\n  forventet ${JSON.stringify(expected)}\n  fikk      ${JSON.stringify(actual)}`
		);
	}
}

check("ingen samtykke fra start", readConsent(), null);
check("hasConsent uten valg", hasConsent("analytics"), false);

const accepted = acceptAll();
check("godta alle lagres", accepted.choices, ALLOW_ALL);
check("versjon settes", accepted.version, CONSENT_VERSION);
check("tidspunkt er ISO", Number.isNaN(Date.parse(accepted.updatedAt)), false);
check("har analytics etter ja", hasConsent("analytics"), true);
check("localStorage-nøkkel", store.has(CONSENT_STORAGE_KEY), true);

const denied = denyAll();
check("avvis alle", denied.choices, DENY_ALL);
check("ingen analytics etter nei", hasConsent("analytics"), false);

saveConsent({ analytics: true, marketing: false, embeds: true });
check("delvis samtykke: analytics", hasConsent("analytics"), true);
check("delvis samtykke: marketing", hasConsent("marketing"), false);
check("delvis samtykke: embeds", hasConsent("embeds"), true);

// Hver import under er en ny modulinstans, slik at cachen ikke skjuler
// hva som faktisk ligger i localStorage.

// Gammel versjon skal tvinge nytt samtykke.
const stale = await import(`../src/lib/consent?stale=${Math.random()}`);
const raw = JSON.parse(store.get(CONSENT_STORAGE_KEY) ?? "{}");
store.set(
	CONSENT_STORAGE_KEY,
	JSON.stringify({ ...raw, version: CONSENT_VERSION - 1 })
);
check("gammel versjon ignoreres", stale.readConsent(), null);

// Gyldig lagret verdi leses.
const valid = await import(`../src/lib/consent?valid=${Math.random()}`);
store.set(CONSENT_STORAGE_KEY, JSON.stringify(raw));
check("gyldig verdi leses", valid.readConsent()?.version, CONSENT_VERSION);

// Ugyldig JSON skal ikke krasje.
const broken = await import(`../src/lib/consent?broken=${Math.random()}`);
store.set(CONSENT_STORAGE_KEY, "{ ikke json");
check("tåler ødelagt verdi", broken.readConsent(), null);

// Abonnement skal varsles ved endring.
let notified = 0;
const unsubscribe = subscribeConsent(() => {
	notified += 1;
});
saveConsent(ALLOW_ALL);
check("abonnent varsles", notified >= 1, true);
unsubscribe();
saveConsent(DENY_ALL);
check("avmeldt abonnent varsles ikke", notified, 1);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
