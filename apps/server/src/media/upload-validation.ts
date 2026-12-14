/**
 * Validering av bildeopplasting. Egen fil fordi reglene er sikkerhetskritiske
 * og skal kunne testes uten HTTP eller R2.
 */

export type ImageFormat = "jpeg" | "png" | "gif" | "webp" | "avif";

export const IMAGE_EXTENSIONS: Readonly<Record<ImageFormat, string>> = {
	jpeg: "jpg",
	png: "png",
	gif: "gif",
	webp: "webp",
	avif: "avif",
};

/**
 * SVG er bevisst ikke tillatt: en SVG er et dokument som kan inneholde
 * skript, og den ville blitt servert fra vårt eget domene.
 */
const ALLOWED_DECLARED_TYPES: Readonly<Record<string, ImageFormat>> = {
	"image/jpeg": "jpeg",
	"image/png": "png",
	"image/gif": "gif",
	"image/webp": "webp",
	"image/avif": "avif",
};

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024;

function startsWith(bytes: Uint8Array, signature: readonly number[]): boolean {
	if (bytes.length < signature.length) {
		return false;
	}
	return signature.every((value, index) => bytes[index] === value);
}

function asciiAt(bytes: Uint8Array, offset: number, text: string): boolean {
	if (bytes.length < offset + text.length) {
		return false;
	}
	for (let index = 0; index < text.length; index += 1) {
		if (bytes[offset + index] !== text.charCodeAt(index)) {
			return false;
		}
	}
	return true;
}

/**
 * Leser filsignaturen (magic bytes) i stedet for å stole på klientens
 * `Content-Type`, som hvem som helst kan sette til `image/png`.
 */
export function detectImageFormat(bytes: Uint8Array): ImageFormat | null {
	if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
		return "jpeg";
	}
	if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
		return "png";
	}
	if (asciiAt(bytes, 0, "GIF87a") || asciiAt(bytes, 0, "GIF89a")) {
		return "gif";
	}
	if (asciiAt(bytes, 0, "RIFF") && asciiAt(bytes, 8, "WEBP")) {
		return "webp";
	}
	// AVIF: ISO-BMFF-boks der "ftyp" står på offset 4 og merket på offset 8.
	if (
		asciiAt(bytes, 4, "ftyp") &&
		(asciiAt(bytes, 8, "avif") || asciiAt(bytes, 8, "avis"))
	) {
		return "avif";
	}
	return null;
}

export type UploadValidation =
	| { ok: true; format: ImageFormat; extension: string }
	| { ok: false; status: 400 | 413 | 415; message: string };

export function validateImageUpload(input: {
	declaredType: string;
	size: number;
	bytes: Uint8Array;
}): UploadValidation {
	if (input.size === 0) {
		return { ok: false, status: 400, message: "Filen er tom." };
	}
	if (input.size > MAX_UPLOAD_BYTES) {
		return { ok: false, status: 413, message: "Filen er større enn 5 MB." };
	}

	const declared = ALLOWED_DECLARED_TYPES[input.declaredType.toLowerCase()];
	if (!declared) {
		return {
			ok: false,
			status: 415,
			message: "Bare JPG, PNG, GIF, WebP og AVIF er tillatt.",
		};
	}

	const actual = detectImageFormat(input.bytes);
	if (!actual) {
		return {
			ok: false,
			status: 415,
			message: "Filen ser ikke ut som et bilde.",
		};
	}
	if (actual !== declared) {
		return {
			ok: false,
			status: 415,
			message: "Filinnholdet stemmer ikke med filtypen.",
		};
	}

	return { ok: true, format: actual, extension: IMAGE_EXTENSIONS[actual] };
}

/** Nøkler vi selv har laget: 2026/12/<uuid>.<ext> */
const KEY_PATTERN =
	/^\d{4}\/\d{2}\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|gif|webp|avif)$/;

export function isValidMediaKey(key: string): boolean {
	return KEY_PATTERN.test(key);
}
