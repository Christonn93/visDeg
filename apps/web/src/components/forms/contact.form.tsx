import { useForm, useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@visDeg/ui/components/button";
import { Input } from "@visDeg/ui/components/input";
import { Textarea } from "@visDeg/ui/components/textarea";
import { AlertTriangle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { useTRPC } from "@/utils/trpc";

export const contactSchema = z.object({
	name: z.string().min(2, "Navnet må ha minst 2 tegn"),
	email: z.string().email("Ugyldig e-postadresse"),
	subject: z.string().min(2, "Skriv et emne"),
	message: z.string().min(10, "Meldingen må ha minst 10 tegn"),
});

export type ContactValues = z.infer<typeof contactSchema>;

const FALLBACK_EMAIL = "post@visdeg.no";

type SubmitState =
	| { kind: "idle" }
	| { kind: "success"; confirmationSent: boolean }
	| { kind: "error"; message: string };

// Changed to solid background and visible border
const fieldClassName =
	"bg-background border-border shadow-sm aria-invalid:border-destructive aria-invalid:ring-destructive/20";

export function ContactForm() {
	const trpc = useTRPC();
	const [state, setState] = useState<SubmitState>({ kind: "idle" });
	const [honeypot, setHoneypot] = useState("");
	const startedAt = useRef<number | null>(null);

	useEffect(() => {
		startedAt.current = Date.now();
	}, []);

	const submit = useMutation(trpc.contact.submit.mutationOptions());

	const form = useForm({
		defaultValues: {
			name: "",
			email: "",
			subject: "",
			message: "",
		} satisfies ContactValues,
		validators: {
			onSubmit: contactSchema,
		},
		onSubmit: async ({ value }) => {
			setState({ kind: "idle" });
			try {
				const result = await submit.mutateAsync({
					name: value.name,
					email: value.email,
					subject: value.subject,
					message: value.message,
					hpField: honeypot,
					startedAt: startedAt.current ?? undefined,
				});
				setState({
					kind: "success",
					confirmationSent: result.confirmationSent,
				});
				form.reset();
			} catch (error) {
				setState({
					kind: "error",
					message:
						error instanceof Error && error.message
							? error.message
							: "Noe gikk galt da vi skulle sende meldingen.",
				});
			}
		},
	});

	// useStore gir reaktiv tilgang uten form.Subscribe, som ikke lar seg
	// type riktig når biome sorterer JSX-attributtene alfabetisk.
	const canSubmit = useStore(form.store, (snapshot) => snapshot.canSubmit);
	const isSubmitting = useStore(
		form.store,
		(snapshot) => snapshot.isSubmitting
	);

	if (state.kind === "success") {
		return (
			<div
				className="rounded-2xl border border-secondary/40 bg-secondary/10 p-8 text-center"
				role="status"
			>
				<CheckCircle2
					aria-hidden="true"
					className="mx-auto h-10 w-10 text-primary"
				/>
				<h3 className="mt-4 font-bold font-display text-heading text-xl">
					Takk – vi har fått meldingen
				</h3>
				<p className="mt-2 text-muted-foreground text-sm">
					Vi svarer så fort vi kan, ofte innen én virkedag.
				</p>
				{state.confirmationSent ? (
					<p className="mt-2 text-muted-foreground text-sm">
						Du får en bekreftelse på e-post.
					</p>
				) : (
					<p className="mt-2 text-muted-foreground text-sm">
						Bekreftelsen på e-post fikk vi ikke sendt, men meldingen er mottatt.
					</p>
				)}
				<Button
					className="mt-6"
					onClick={() => setState({ kind: "idle" })}
					variant="ghostline"
				>
					Send en ny melding
				</Button>
			</div>
		);
	}

	return (
		<form
			className="space-y-5"
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				form.handleSubmit();
			}}
		>
			<div className="grid gap-5 md:grid-cols-2">
				<form.Field name="name">
					{(field) => (
						<div className="space-y-2">
							<label
								className="font-medium text-foreground text-sm"
								htmlFor={field.name}
							>
								Navn
							</label>
							<Input
								aria-describedby={
									field.state.meta.errors.length > 0
										? `${field.name}-error`
										: undefined
								}
								aria-invalid={field.state.meta.errors.length > 0}
								autoComplete="name"
								className={fieldClassName}
								id={field.name}
								name={field.name}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								placeholder="Ditt navn"
								value={field.state.value}
							/>
							{field.state.meta.errors.length > 0 && (
								<p
									className="text-destructive text-xs"
									id={`${field.name}-error`}
								>
									{field.state.meta.errors[0]?.message}
								</p>
							)}
						</div>
					)}
				</form.Field>

				<form.Field name="email">
					{(field) => (
						<div className="space-y-2">
							<label
								className="font-medium text-foreground text-sm"
								htmlFor={field.name}
							>
								E-post
							</label>
							<Input
								aria-describedby={
									field.state.meta.errors.length > 0
										? `${field.name}-error`
										: undefined
								}
								aria-invalid={field.state.meta.errors.length > 0}
								autoComplete="email"
								className={fieldClassName}
								id={field.name}
								name={field.name}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								placeholder="deg@eksempel.no"
								type="email"
								value={field.state.value}
							/>
							{field.state.meta.errors.length > 0 && (
								<p
									className="text-destructive text-xs"
									id={`${field.name}-error`}
								>
									{field.state.meta.errors[0]?.message}
								</p>
							)}
						</div>
					)}
				</form.Field>
			</div>

			<form.Field name="subject">
				{(field) => (
					<div className="space-y-2">
						<label
							className="font-medium text-foreground text-sm"
							htmlFor={field.name}
						>
							Emne
						</label>
						<Input
							aria-describedby={
								field.state.meta.errors.length > 0
									? `${field.name}-error`
									: undefined
							}
							aria-invalid={field.state.meta.errors.length > 0}
							className={fieldClassName}
							id={field.name}
							name={field.name}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							placeholder="Hva gjelder det?"
							value={field.state.value}
						/>
						{field.state.meta.errors.length > 0 && (
							<p
								className="text-destructive text-xs"
								id={`${field.name}-error`}
							>
								{field.state.meta.errors[0]?.message}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="message">
				{(field) => (
					<div className="space-y-2">
						<label
							className="font-medium text-foreground text-sm"
							htmlFor={field.name}
						>
							Melding
						</label>
						<Textarea
							aria-describedby={
								field.state.meta.errors.length > 0
									? `${field.name}-error`
									: undefined
							}
							aria-invalid={field.state.meta.errors.length > 0}
							className={`${fieldClassName} resize-none`}
							id={field.name}
							name={field.name}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							placeholder="Skriv litt om hva du trenger hjelp med…"
							rows={6}
							value={field.state.value}
						/>
						{field.state.meta.errors.length > 0 && (
							<p
								className="text-destructive text-xs"
								id={`${field.name}-error`}
							>
								{field.state.meta.errors[0]?.message}
							</p>
						)}
					</div>
				)}
			</form.Field>

			{/* Honeypot: skjult for folk, fristende for bots. */}
			<div aria-hidden="true" className="hidden">
				<label htmlFor="company-website">Nettside</label>
				<input
					autoComplete="off"
					id="company-website"
					name="company-website"
					onChange={(event) => setHoneypot(event.target.value)}
					tabIndex={-1}
					value={honeypot}
				/>
			</div>

			{state.kind === "error" && (
				<div
					className="flex gap-3 rounded-xl border border-destructive/40 bg-destructive/10 p-4 text-sm"
					role="alert"
				>
					<AlertTriangle
						aria-hidden="true"
						className="mt-0.5 h-5 w-5 shrink-0 text-destructive"
					/>
					<div>
						<p className="font-semibold text-destructive">
							Meldingen ble ikke sendt
						</p>
						<p className="mt-1 text-foreground">{state.message}</p>
						<p className="mt-2 text-muted-foreground">
							Du kan også sende e-post direkte til{" "}
							<a
								className="font-semibold text-primary underline"
								href={`mailto:${FALLBACK_EMAIL}`}
							>
								{FALLBACK_EMAIL}
							</a>
							.
						</p>
					</div>
				</div>
			)}

			<Button
				className="w-full md:w-auto md:px-8"
				disabled={!canSubmit || isSubmitting}
				size="lg"
				type="submit"
				variant="turquoise"
			>
				{isSubmitting ? (
					<>
						Sender… <Loader2 className="ml-2 h-4 w-4 animate-spin" />
					</>
				) : (
					<>
						Send melding <Send className="ml-2 h-4 w-4" />
					</>
				)}
			</Button>
		</form>
	);
}
