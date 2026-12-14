/**
 * Enkel utglidning av meldinger per IP. Holder i praksis for skjemaet, men er
 * per Worker-instans: den er et hinder for bots, ikke en garanti. Skal det
 * håndheves strengt, må telleren flyttes til D1 eller KV.
 */
const MAX_PER_WINDOW = 3;
const WINDOW_MS = 10 * 60 * 1000;

const buckets = new Map<string, number[]>();

export function isRateLimited(
	key: string,
	now: number = Date.now(),
	max: number = MAX_PER_WINDOW,
	windowMs: number = WINDOW_MS
): boolean {
	const cutoff = now - windowMs;
	const attempts = (buckets.get(key) ?? []).filter(
		(timestamp) => timestamp > cutoff
	);

	if (attempts.length >= max) {
		buckets.set(key, attempts);
		return true;
	}

	attempts.push(now);
	buckets.set(key, attempts);

	// Rydd bort gamle nøkler så kartet ikke vokser i det uendelige.
	if (buckets.size > 500) {
		for (const [bucketKey, timestamps] of buckets) {
			if (timestamps.every((timestamp) => timestamp <= cutoff)) {
				buckets.delete(bucketKey);
			}
		}
	}

	return false;
}

export function resetRateLimits(): void {
	buckets.clear();
}
