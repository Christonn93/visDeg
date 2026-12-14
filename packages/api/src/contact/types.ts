import type { MailClient } from "@visDeg/resend";

/** Alt e-postoppsett samlet, slik at ruteren ikke leser env selv. */
export interface MailRuntime {
	client: MailClient;
	from: string;
	/** Adressen vi oppgir som svar-adresse til avsenderen. */
	replyToEmail: string;
	to: string[];
}

export interface ContactSubmission {
	clientIp: string;
	email: string;
	message: string;
	name: string;
	phone: string | null;
	receivedAt: Date;
	subject: string;
}

export interface ContactListener {
	/**
	 * Kritisk = henvendelsen er ikke mottatt hvis denne feiler.
	 * Ukritisk feil gir bare et hint til brukeren om at noe mangler.
	 */
	critical: boolean;
	/** Brukes i logger og feilrapportering. */
	name: string;
	run: (submission: ContactSubmission, mail: MailRuntime) => Promise<void>;
}

export interface DispatchResult {
	/** False når kvitteringen til avsender ikke gikk ut. */
	confirmationSent: boolean;
	/** True når alle kritiske lyttere har kjørt. */
	delivered: boolean;
	failures: { name: string; critical: boolean; message: string }[];
}
