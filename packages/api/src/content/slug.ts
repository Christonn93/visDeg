/** Lager en lesbar slug av en tittel: "Nye fotopakker for høsten" → "nye-fotopakker-for-hosten". */
export function contentSlug(title: string): string {
	return title
		.toLowerCase()
		.replaceAll("æ", "ae")
		.replaceAll("ø", "o")
		.replaceAll("å", "a")
		.normalize("NFD")
		.replace(/[\u0300-\u036F]/g, "")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "")
		.slice(0, 80);
}
