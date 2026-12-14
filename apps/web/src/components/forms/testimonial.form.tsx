"use client";

import { useForm, useStore } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@visDeg/ui/components/button";
import { Input } from "@visDeg/ui/components/input";
import { Textarea } from "@visDeg/ui/components/textarea";
import { AlertTriangle, CheckCircle2, Loader2, Send } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { z } from "zod";

import { useTRPC } from "@/utils/trpc";

const schema = z.object({
	name: z.string().min(2, "Skriv navnet ditt"),
	company: z.string().max(120),
	quote: z
		.string()
		.min(10, "Skriv noen ord om hvordan det var å jobbe med oss")
		.max(2000, "Hold det under 2000 tegn"),
	email: z.string().email("Ugyldig e-postadresse").or(z.literal("")),
	consent: z.literal(true, {
		message: "Du må godta at sitatet kan publiseres",
	}),
});

type Status =
	| { kind: "idle" }
	| { kind: "success" }
	| { kind: "error"; message: string };

const fieldClass = "bg-background/50";

export function TestimonialForm() {
	const trpc = useTRPC();
	const [status, setStatus] = useState<Status>({ kind: "idle" });
	const [honeypot, setHoneypot] = useState("");
	const startedAt = useRef<number | null>(null);

	useEffect(() => {
		startedAt.current = Date.now();
	}, []);

	const submit = useMutation(trpc.testimonial.submit.mutationOptions());

	const form = useForm({
		defaultValues: {
			name: "",
			company: "",
			quote: "",
			email: "",
			consent: false,
		},
		validators: { onSubmit: schema },
		onSubmit: async ({ value }) => {
			setStatus({ kind: "idle" });
			try {
				await submit.mutateAsync({
					name: value.name,
					company: value.company,
					quote: value.quote,
					email: value.email,
					consent: true,
					hpField: honeypot,
					startedAt: startedAt.current ?? undefined,
				});
				setStatus({ kind: "success" });
				form.reset();
			} catch (error) {
				setStatus({
					kind: "error",
					message:
						error instanceof Error && error.message
							? error.message
							: "Noe gikk galt. Prøv igjen om litt.",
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

	if (status.kind === "success") {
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
					Takk for at du deler!
				</h3>
				<p className="mt-2 text-muted-foreground text-sm">
					Historien er sendt til oss. Vi leser den gjennom før den eventuelt
					publiseres, og du hører fra oss hvis vi trenger noe mer.
				</p>
			</div>
		);
	}

	return (
		<form
			className="space-y-6"
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				form.handleSubmit();
			}}
		>
			<div className="grid gap-6 md:grid-cols-2">
				<form.Field name="name">
					{(field) => (
						<div className="space-y-2">
							<label className="font-medium text-sm" htmlFor={field.name}>
								Navn *
							</label>
							<Input
								autoComplete="name"
								className={fieldClass}
								id={field.name}
								name={field.name}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								value={field.state.value}
							/>
							{field.state.meta.errors.length > 0 && (
								<p className="text-destructive text-xs">
									{field.state.meta.errors[0]?.message}
								</p>
							)}
						</div>
					)}
				</form.Field>

				<form.Field name="company">
					{(field) => (
						<div className="space-y-2">
							<label className="font-medium text-sm" htmlFor={field.name}>
								Bedrift
							</label>
							<Input
								autoComplete="organization"
								className={fieldClass}
								id={field.name}
								name={field.name}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.value)}
								value={field.state.value}
							/>
						</div>
					)}
				</form.Field>
			</div>

			<form.Field name="quote">
				{(field) => (
					<div className="space-y-2">
						<label className="font-medium text-sm" htmlFor={field.name}>
							Historien din *
						</label>
						<Textarea
							className={`${fieldClass} min-h-32`}
							id={field.name}
							name={field.name}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							placeholder="Hva var utfordringen, hva fikk du hjelp til, og hvordan gikk det?"
							rows={6}
							value={field.state.value}
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors[0]?.message}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="email">
				{(field) => (
					<div className="space-y-2">
						<label className="font-medium text-sm" htmlFor={field.name}>
							E-post (valgfritt)
						</label>
						<Input
							autoComplete="email"
							className={fieldClass}
							id={field.name}
							name={field.name}
							onBlur={field.handleBlur}
							onChange={(event) => field.handleChange(event.target.value)}
							placeholder="Brukes bare hvis vi trenger å spørre om noe"
							type="email"
							value={field.state.value}
						/>
						{field.state.meta.errors.length > 0 && (
							<p className="text-destructive text-xs">
								{field.state.meta.errors[0]?.message}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<form.Field name="consent">
				{(field) => (
					<div>
						<label
							className="flex items-start gap-3 text-sm"
							htmlFor={field.name}
						>
							<input
								checked={field.state.value}
								className="mt-1 h-4 w-4"
								id={field.name}
								name={field.name}
								onBlur={field.handleBlur}
								onChange={(event) => field.handleChange(event.target.checked)}
								type="checkbox"
							/>
							<span>
								Jeg godtar at sitatet kan publiseres på visdeg.no med navn og
								bedrift. Vi spør alltid før vi endrer noe.
							</span>
						</label>
						{field.state.meta.errors.length > 0 && (
							<p className="mt-1 text-destructive text-xs">
								{field.state.meta.errors[0]?.message}
							</p>
						)}
					</div>
				)}
			</form.Field>

			<div aria-hidden="true" className="hidden">
				<label htmlFor="testimonial-website">Nettside</label>
				<input
					autoComplete="off"
					id="testimonial-website"
					onChange={(event) => setHoneypot(event.target.value)}
					tabIndex={-1}
					value={honeypot}
				/>
			</div>

			{status.kind === "error" && (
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
							Historien ble ikke sendt
						</p>
						<p className="mt-1">{status.message}</p>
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
						Send historien <Send className="ml-2 h-4 w-4" />
					</>
				)}
			</Button>
		</form>
	);
}
