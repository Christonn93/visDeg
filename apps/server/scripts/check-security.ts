/**
 * Sjekker sikkerhetslogikken uten HTTP.
 * Kjøres med `bun run check:security`.
 */
import { isAllowedStateChangingRequest } from "../src/http/csrf";
import { rateLimitKey } from "../src/http/rate-limit";
import {
	detectImageFormat,
	isValidMediaKey,
	validateImageUpload,
} from "../src/media/upload-validation";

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

/* ---------------------------------- CSRF ---------------------------------- */

const allowed = ["https://visdeg.no", "https://visdeg-web-*.workers.dev"];

check(
	"GET slipper alltid gjennom",
	isAllowedStateChangingRequest({
		method: "GET",
		origin: "https://evil.example.com",
		allowedPatterns: allowed,
	}),
	true
);
check(
	"POST fra kjent origin",
	isAllowedStateChangingRequest({
		method: "POST",
		origin: "https://visdeg.no",
		allowedPatterns: allowed,
	}),
	true
);
check(
	"POST fra kjent jokertegn-origin",
	isAllowedStateChangingRequest({
		method: "POST",
		origin: "https://visdeg-web-live-chrisdev-abc.workers.dev",
		allowedPatterns: allowed,
	}),
	true
);
check(
	"POST fra fremmed origin blokkeres",
	isAllowedStateChangingRequest({
		method: "POST",
		origin: "https://evil.example.com",
		allowedPatterns: allowed,
	}),
	false
);
check(
	"POST uten origin (curl/SSR) slipper gjennom",
	isAllowedStateChangingRequest({
		method: "POST",
		origin: undefined,
		allowedPatterns: allowed,
	}),
	true
);
check(
	"luresuffix avvises",
	isAllowedStateChangingRequest({
		method: "POST",
		origin: "https://visdeg.no.evil.com",
		allowedPatterns: allowed,
	}),
	false
);
check(
	"DELETE sjekkes også",
	isAllowedStateChangingRequest({
		method: "DELETE",
		origin: "https://evil.example.com",
		allowedPatterns: allowed,
	}),
	false
);

/* ------------------------------ filsignaturer ----------------------------- */

const bytes = (...values: number[]) => new Uint8Array(values);

check(
	"jpeg-signatur",
	detectImageFormat(bytes(0xff, 0xd8, 0xff, 0xe0)),
	"jpeg"
);
check(
	"png-signatur",
	detectImageFormat(bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a)),
	"png"
);
check(
	"gif-signatur",
	detectImageFormat(new TextEncoder().encode("GIF89a....")),
	"gif"
);
check(
	"webp-signatur",
	detectImageFormat(new TextEncoder().encode("RIFF0000WEBPVP8 ")),
	"webp"
);
check(
	"avif-signatur",
	detectImageFormat(new TextEncoder().encode("0000ftypavif0000")),
	"avif"
);
check(
	"tilfeldige data avvises",
	detectImageFormat(new TextEncoder().encode("<html>")),
	null
);
check(
	"svg avvises",
	detectImageFormat(new TextEncoder().encode("<svg xmlns=...")),
	null
);
check(
	"jpeg med javascript bak signaturen avvises ikke av format, men av type",
	validateImageUpload({
		declaredType: "image/svg+xml",
		size: 10,
		bytes: bytes(0xff, 0xd8, 0xff, 0xe0),
	}).ok,
	false
);
check(
	"feil deklarert type avvises",
	validateImageUpload({
		declaredType: "image/png",
		size: 10,
		bytes: bytes(0xff, 0xd8, 0xff, 0xe0),
	}).ok,
	false
);
check(
	"ekte png godtas",
	validateImageUpload({
		declaredType: "image/png",
		size: 10,
		bytes: bytes(0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a),
	}),
	{ ok: true, format: "png", extension: "png" }
);
check(
	"for stor fil avvises",
	validateImageUpload({
		declaredType: "image/jpeg",
		size: 6 * 1024 * 1024,
		bytes: bytes(0xff, 0xd8, 0xff),
	}).ok,
	false
);
check(
	"tom fil avvises",
	validateImageUpload({ declaredType: "image/jpeg", size: 0, bytes: bytes() })
		.ok,
	false
);

/* -------------------------------- medianøkler ------------------------------ */

check(
	"gyldig nøkkel",
	isValidMediaKey("2026/12/cf4985d2-50c3-40bc-9127-86e347310e09.jpg"),
	true
);
check("sti-triksing avvises", isValidMediaKey("../../secret.jpg"), false);
check("annet format avvises", isValidMediaKey("2026/12/abc.html"), false);
check("feil uuid avvises", isValidMediaKey("2026/12/not-a-uuid.jpg"), false);

/* ------------------------------- rate limit -------------------------------- */

check("rate limit-nøkkel", rateLimitKey("auth", "1.2.3.4"), "auth:1.2.3.4");
check(
	"rate limit-nøkkel klippes",
	rateLimitKey("auth", "x".repeat(400)).length <= 200,
	true
);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
