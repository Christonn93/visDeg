import { useSyncExternalStore } from "react";

import {
	type ConsentRecord,
	readConsent,
	subscribeConsent,
} from "@/lib/consent";

/**
 * Leser lagret samtykke. Returnerer null på serveren og første render,
 * deretter faktisk verdi – uten hydreringsfeil.
 */
export function useConsent(): ConsentRecord | null {
	return useSyncExternalStore(subscribeConsent, readConsent, () => null);
}
