/**
 * Sjekker CORS-matching. Kjøres med `bun run check:origins`.
 */
import { isAllowedOrigin, parseOrigins } from "../src/origins";

const allowed = parseOrigins(
	"http://localhost:3001,https://visdeg.no,https://www.visdeg.no,https://visdeg-web-*.christopher-c02.workers.dev"
);

const cases: [string, boolean][] = [
	["http://localhost:3001", true],
	["https://visdeg.no", true],
	["https://www.visdeg.no", true],
	[
		"https://visdeg-web-live-chrisdev-xul34behz5u2bhn5.christopher-c02.workers.dev",
		true,
	],
	["https://visdeg-web-dev-chrisdev-abc.christopher-c02.workers.dev", true],
	["https://evil.example.com", false],
	["https://visdeg.no.evil.com", false],
	["https://visdeg-web-abc.other-account.workers.dev", false],
	["http://localhost:3000", false],
	["", false],
];

let failures = 0;
for (const [origin, expected] of cases) {
	const actual = isAllowedOrigin(origin, allowed);
	if (actual === expected) {
		console.log(`ok   ${origin} -> ${actual}`);
	} else {
		failures += 1;
		console.error(`FAIL ${origin}: forventet ${expected}, fikk ${actual}`);
	}
}
console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
