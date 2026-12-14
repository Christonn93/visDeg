/**
 * Sjekker kontaktskjemalogikken uten å sende e-post.
 * Kjøres med `bun run check:contact`.
 */
import { dispatchContact } from "../src/contact/dispatch";
import { isRateLimited, resetRateLimits } from "../src/contact/rate-limit";
import type { ContactListener, MailRuntime } from "../src/contact/types";

let failures = 0;
function check(name: string, actual: unknown, expected: unknown) {
	if (JSON.stringify(actual) === JSON.stringify(expected)) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(
			`FAIL ${name}\n  expected ${JSON.stringify(expected)}\n  actual   ${JSON.stringify(actual)}`
		);
	}
}

const submission = {
	name: "Kari",
	email: "kari@eksempel.no",
	phone: null,
	subject: "Test",
	message: "Melding",
	receivedAt: new Date("2026-12-11T11:04:00Z"),
	clientIp: "203.0.113.9",
};

const mail = {
	from: "VisDEG <post@visdeg.no>",
	to: ["post@visdeg.no"],
	replyToEmail: "post@visdeg.no",
} as unknown as MailRuntime;

const ok: ContactListener = {
	name: "ok",
	critical: true,
	run: () => Promise.resolve(),
};
const criticalFail: ContactListener = {
	name: "critical-fail",
	critical: true,
	run: () => Promise.reject(new Error("SMTP nede")),
};
const softFail: ContactListener = {
	name: "soft-fail",
	critical: false,
	run: () => Promise.reject(new Error("kvittering feilet")),
};

const allGood = await dispatchContact(submission, mail, [ok]);
check("all good: delivered", allGood.delivered, true);
check("all good: confirmation sent", allGood.confirmationSent, true);
check("all good: no failures", allGood.failures.length, 0);

const withSoftFail = await dispatchContact(submission, mail, [ok, softFail]);
check("soft fail: still delivered", withSoftFail.delivered, true);
check("soft fail: confirmation not sent", withSoftFail.confirmationSent, false);
check(
	"soft fail: failure recorded",
	withSoftFail.failures[0]?.name,
	"soft-fail"
);

const withCriticalFail = await dispatchContact(submission, mail, [
	ok,
	criticalFail,
	softFail,
]);
check("critical fail: not delivered", withCriticalFail.delivered, false);
check(
	"critical fail: both failures recorded",
	withCriticalFail.failures.map((failure) => failure.name).sort(),
	["critical-fail", "soft-fail"]
);

// Rate limit: 3 per 10 minutter per IP.
resetRateLimits();
const now = 1_800_000_000_000;
check("rate limit: 1st", isRateLimited("1.2.3.4", now), false);
check("rate limit: 2nd", isRateLimited("1.2.3.4", now + 1), false);
check("rate limit: 3rd", isRateLimited("1.2.3.4", now + 2), false);
check("rate limit: 4th blocked", isRateLimited("1.2.3.4", now + 3), true);
check(
	"rate limit: other ip unaffected",
	isRateLimited("5.6.7.8", now + 4),
	false
);
check(
	"rate limit: window resets",
	isRateLimited("1.2.3.4", now + 10 * 60 * 1000 + 10),
	false
);
resetRateLimits();

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
