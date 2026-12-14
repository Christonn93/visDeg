import { TRPCError } from "@trpc/server";
import { z } from "zod";

import { dispatchContact } from "../contact/dispatch";
import { isRateLimited } from "../contact/rate-limit";
import { publicProcedure, router } from "../index";

const MIN_FILL_MS = 2000;

const contactInput = z.object({
	name: z.string().trim().min(2).max(80),
	email: z.string().trim().email().max(160),
	phone: z.string().trim().max(40).optional().or(z.literal("")),
	subject: z.string().trim().min(2).max(140),
	message: z.string().trim().min(10).max(5000),
	/** Honeypot: skjult felt som mennesker ikke fyller ut. */
	hpField: z.string().max(200).optional(),
	/** Når skjemaet ble vist, i ms. Brukes til å avvise maskinelle innsendinger. */
	startedAt: z.number().int().nonnegative().optional(),
});

const SILENT_SUCCESS = { ok: true, confirmationSent: false } as const;

export const contactRouter = router({
	submit: publicProcedure
		.input(contactInput)
		.mutation(async ({ ctx, input }) => {
			// Bot-feller: svar «ok» uten å gjøre noe, så bots ikke lærer.
			if (input.hpField && input.hpField.trim().length > 0) {
				return SILENT_SUCCESS;
			}
			if (
				input.startedAt !== undefined &&
				Date.now() - input.startedAt < MIN_FILL_MS
			) {
				return SILENT_SUCCESS;
			}

			if (isRateLimited(ctx.clientIp)) {
				throw new TRPCError({
					code: "TOO_MANY_REQUESTS",
					message:
						"Du har sendt flere meldinger på kort tid. Vent noen minutter og prøv igjen, eller ring oss.",
				});
			}

			if (!ctx.mail) {
				console.error(
					"Kontaktskjema: RESEND_API_KEY mangler, kan ikke sende e-post"
				);
				throw new TRPCError({
					code: "PRECONDITION_FAILED",
					message:
						"Kontaktskjemaet er ikke tilgjengelig akkurat nå. Send gjerne e-post til post@visdeg.no i stedet.",
				});
			}

			const result = await dispatchContact(
				{
					name: input.name,
					email: input.email,
					phone: input.phone?.trim() ? input.phone.trim() : null,
					subject: input.subject,
					message: input.message,
					receivedAt: new Date(),
					clientIp: ctx.clientIp,
				},
				ctx.mail
			);

			if (!result.delivered) {
				throw new TRPCError({
					code: "BAD_GATEWAY",
					message:
						"Vi fikk ikke sendt meldingen. Prøv igjen om et lite øyeblikk, eller send e-post til post@visdeg.no.",
					cause: result.failures,
				});
			}

			return { ok: true, confirmationSent: result.confirmationSent } as const;
		}),
});
