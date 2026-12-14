import { render } from "@react-email/render";
import type { ReactElement } from "react";
import { Resend } from "resend";

export interface MailClientConfig {
	apiKey: string;
}

export interface SendMailOptions {
	from: string;
	idempotencyKey?: string;
	react: ReactElement;
	replyTo?: string | string[];
	subject: string;
	/** Ren tekst-versjon. Anbefalt: gir bedre levering og lesbarhet. */
	text?: string;
	to: string | string[];
}

export interface MailClient {
	send: (options: SendMailOptions) => Promise<{ id: string }>;
}

/**
 * Sender e-post via Resend. HTML rendres eksplisitt her i stedet for å la
 * SDK-et gjøre det, slik at bundling og feilmeldinger er forutsigbare i
 * Cloudflare Workers.
 */
export function createMailClient({ apiKey }: MailClientConfig): MailClient {
	const resend = new Resend(apiKey);

	return {
		async send(options: SendMailOptions): Promise<{ id: string }> {
			const html = await render(options.react);

			const { data, error } = await resend.emails.send(
				{
					from: options.from,
					to: options.to,
					subject: options.subject,
					html,
					...(options.text ? { text: options.text } : {}),
					...(options.replyTo ? { replyTo: options.replyTo } : {}),
				},
				options.idempotencyKey
					? { idempotencyKey: options.idempotencyKey }
					: undefined
			);

			if (error) {
				throw new Error(`Resend: ${error.message}`);
			}
			if (!data) {
				throw new Error("Resend returnerte ingen kvittering");
			}

			return { id: data.id };
		},
	};
}
