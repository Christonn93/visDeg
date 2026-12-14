const TRAILING_SLASHES = /\/+$/;

/** Fjerner avsluttende skråstreker: "https://x/" → "https://x". */
export function stripTrailingSlash(value: string): string {
	return value.replace(TRAILING_SLASHES, "");
}
