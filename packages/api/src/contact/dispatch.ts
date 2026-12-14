import { contactListeners } from "./listeners";
import type {
	ContactListener,
	ContactSubmission,
	DispatchResult,
	MailRuntime,
} from "./types";

function errorMessage(error: unknown): string {
	return error instanceof Error ? error.message : String(error);
}

/**
 * Kjører alle lytterne for en henvendelse. Kritiske feil gjør at brukeren får
 * beskjed om at meldingen ikke er sendt; ukritiske feil rapporteres bare.
 */
export async function dispatchContact(
	submission: ContactSubmission,
	mail: MailRuntime,
	listeners: readonly ContactListener[] = contactListeners
): Promise<DispatchResult> {
	const results = await Promise.allSettled(
		listeners.map((listener) => listener.run(submission, mail))
	);

	const failures: DispatchResult["failures"] = [];
	let delivered = true;
	let confirmationSent = true;

	results.forEach((result, index) => {
		const listener = listeners[index];
		if (!listener || result.status === "fulfilled") {
			return;
		}
		failures.push({
			name: listener.name,
			critical: listener.critical,
			message: errorMessage(result.reason),
		});
		if (listener.critical) {
			delivered = false;
		} else {
			confirmationSent = false;
		}
	});

	if (failures.length > 0) {
		console.error("Kontaktskjema: lytter feilet", failures);
	}

	return { delivered, confirmationSent, failures };
}
