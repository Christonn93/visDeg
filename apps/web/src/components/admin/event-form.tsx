import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "@tanstack/react-router";
import {
	EVENT_CATEGORIES,
	EVENT_FORMATS,
	EVENT_STATUSES,
	type EventCategoryId,
	type EventFormatId,
	type EventStatusId,
	RECURRENCE_FREQUENCIES,
	type RecurrenceFrequencyId,
} from "@visDeg/api/calendar/constants";
import type { PublicEvent } from "@visDeg/api/calendar/types";
import { Button } from "@visDeg/ui/components/button";
import { useState } from "react";
import { toast } from "sonner";

import { useTRPC } from "@/utils/trpc";

interface FormState {
	allDay: boolean;
	capacity: string;
	category: EventCategoryId;
	description: string;
	endAt: string;
	format: EventFormatId;
	locationAddress: string;
	locationName: string;
	price: string;
	priceNote: string;
	registrationUrl: string;
	startAt: string;
	status: EventStatusId;
	title: string;
}

const pad = (value: number) => String(value).padStart(2, "0");

/** ISO → verdi for <input type="datetime-local"> i nettleserens tidssone. */
export function toLocalInput(iso: string): string {
	const date = new Date(iso);
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

function emptyState(): FormState {
	const start = new Date();
	start.setDate(start.getDate() + 7);
	start.setHours(9, 0, 0, 0);
	const end = new Date(start.getTime() + 2 * 60 * 60 * 1000);

	return {
		title: "",
		description: "",
		category: "annet",
		format: "fysisk",
		locationName: "Makkerbasen, Hinderveien 5B",
		locationAddress: "Sandefjord",
		startAt: toLocalInput(start.toISOString()),
		endAt: toLocalInput(end.toISOString()),
		allDay: false,
		price: "",
		priceNote: "",
		registrationUrl: "",
		capacity: "",
		status: "draft",
	};
}

function fromEvent(event: PublicEvent): FormState {
	return {
		title: event.title,
		description: event.description,
		category: event.category,
		format: event.format,
		locationName: event.locationName ?? "",
		locationAddress: event.locationAddress ?? "",
		startAt: toLocalInput(event.startAt),
		endAt: toLocalInput(event.endAt),
		allDay: event.allDay,
		price: event.price ?? "",
		priceNote: event.priceNote ?? "",
		registrationUrl: event.registrationUrl ?? "",
		capacity: event.capacity ? String(event.capacity) : "",
		status: event.status,
	};
}

interface EventFormProps {
	initial?: PublicEvent;
	mode: "create" | "edit";
}

const fieldClass =
	"mt-1 w-full rounded-lg border border-border bg-card px-3 py-2 text-sm text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none";
const labelClass = "block text-sm font-medium text-foreground";

function submitLabel(
	saving: boolean,
	mode: "create" | "edit",
	createLabel: string
): string {
	if (saving) {
		return "Lagrer …";
	}
	return mode === "create" ? createLabel : "Lagre endringer";
}

function Field({
	label,
	name,
	children,
}: {
	label: string;
	name: string;
	children: React.ReactNode;
}) {
	return (
		<div>
			<label className={labelClass} htmlFor={name}>
				{label}
			</label>
			{children}
		</div>
	);
}

export function EventForm({ mode, initial }: EventFormProps) {
	const trpc = useTRPC();
	const navigate = useNavigate();
	const queryClient = useQueryClient();
	const [form, setForm] = useState<FormState>(
		initial ? fromEvent(initial) : emptyState()
	);
	const [repeat, setRepeat] = useState<RecurrenceFrequencyId | "none">("none");
	const [repeatCount, setRepeatCount] = useState("8");

	const update = <K extends keyof FormState>(key: K, value: FormState[K]) =>
		setForm((current) => ({ ...current, [key]: value }));

	const invalidate = async () => {
		await queryClient.invalidateQueries(trpc.adminEvent.pathFilter());
		await queryClient.invalidateQueries(trpc.event.pathFilter());
	};

	const onDone = async (message: string) => {
		await invalidate();
		toast.success(message);
		await navigate({ to: "/admin/arrangementer" });
	};

	const create = useMutation(
		trpc.adminEvent.create.mutationOptions({
			onSuccess: () => onDone("Arrangementet er opprettet"),
			onError: (error) => toast.error(error.message),
		})
	);

	const createSeries = useMutation(
		trpc.adminEvent.createSeries.mutationOptions({
			onSuccess: (series) => onDone(`Opprettet ${series.length} arrangementer`),
			onError: (error) => toast.error(error.message),
		})
	);

	const updateMutation = useMutation(
		trpc.adminEvent.update.mutationOptions({
			onSuccess: () => onDone("Endringene er lagret"),
			onError: (error) => toast.error(error.message),
		})
	);

	function buildValues() {
		return {
			title: form.title.trim(),
			description: form.description,
			category: form.category,
			format: form.format,
			locationName: form.locationName.trim() || null,
			locationAddress: form.locationAddress.trim() || null,
			startAt: new Date(form.startAt).toISOString(),
			endAt: new Date(form.endAt).toISOString(),
			allDay: form.allDay,
			price: form.price.trim() || null,
			priceNote: form.priceNote.trim() || null,
			registrationUrl: form.registrationUrl.trim() || null,
			capacity: form.capacity ? Number(form.capacity) : null,
			status: form.status,
		};
	}

	function handleSubmit(submitEvent: React.FormEvent) {
		submitEvent.preventDefault();

		if (!form.title.trim()) {
			toast.error("Tittel mangler");
			return;
		}
		if (new Date(form.endAt) < new Date(form.startAt)) {
			toast.error("Sluttid kan ikke være før starttid");
			return;
		}

		const values = buildValues();

		if (mode === "edit" && initial) {
			updateMutation.mutate({ id: initial.id, values });
			return;
		}

		if (repeat === "none") {
			create.mutate(values);
			return;
		}

		createSeries.mutate({
			values,
			recurrence: {
				frequency: repeat,
				count: Math.max(1, Math.min(52, Number(repeatCount) || 1)),
			},
		});
	}

	const isSaving =
		create.isPending || createSeries.isPending || updateMutation.isPending;

	return (
		<form className="mt-8 space-y-8" onSubmit={handleSubmit}>
			<div className="grid gap-5 md:grid-cols-2">
				<div className="md:col-span-2">
					<Field label="Tittel" name="tittel">
						<input
							className={fieldClass}
							id="tittel"
							onChange={(event) => update("title", event.target.value)}
							required
							value={form.title}
						/>
					</Field>
				</div>

				<div className="md:col-span-2">
					<Field label="Beskrivelse" name="beskrivelse">
						<textarea
							className={`${fieldClass} min-h-32`}
							id="beskrivelse"
							onChange={(event) => update("description", event.target.value)}
							value={form.description}
						/>
					</Field>
				</div>

				<Field label="Type" name="type">
					<select
						className={fieldClass}
						id="type"
						onChange={(event) =>
							update("category", event.target.value as EventCategoryId)
						}
						value={form.category}
					>
						{EVENT_CATEGORIES.map((category) => (
							<option key={category.id} value={category.id}>
								{category.label}
							</option>
						))}
					</select>
				</Field>

				<Field label="Sted" name="sted">
					<select
						className={fieldClass}
						id="sted"
						onChange={(event) =>
							update("format", event.target.value as EventFormatId)
						}
						value={form.format}
					>
						{EVENT_FORMATS.map((format) => (
							<option key={format.id} value={format.id}>
								{format.label}
							</option>
						))}
					</select>
				</Field>

				<Field label="Lokale" name="lokale">
					<input
						className={fieldClass}
						id="lokale"
						onChange={(event) => update("locationName", event.target.value)}
						value={form.locationName}
					/>
				</Field>

				<Field label="Adresse" name="adresse">
					<input
						className={fieldClass}
						id="adresse"
						onChange={(event) => update("locationAddress", event.target.value)}
						value={form.locationAddress}
					/>
				</Field>

				<Field label="Starter" name="starter">
					<input
						className={fieldClass}
						id="starter"
						onChange={(event) => update("startAt", event.target.value)}
						required
						type="datetime-local"
						value={form.startAt}
					/>
				</Field>

				<Field label="Slutter" name="slutter">
					<input
						className={fieldClass}
						id="slutter"
						onChange={(event) => update("endAt", event.target.value)}
						required
						type="datetime-local"
						value={form.endAt}
					/>
				</Field>

				<Field label="Pris" name="pris">
					<input
						className={fieldClass}
						id="pris"
						onChange={(event) => update("price", event.target.value)}
						placeholder="F.eks. Fra 390,-"
						value={form.price}
					/>
				</Field>

				<Field label="Prismerknad" name="prismerknad">
					<input
						className={fieldClass}
						id="prismerknad"
						onChange={(event) => update("priceNote", event.target.value)}
						placeholder="F.eks. per samling"
						value={form.priceNote}
					/>
				</Field>

				<Field label="Påmelding (Kajabi-lenke)" name="pamelding">
					<input
						className={fieldClass}
						id="pamelding"
						onChange={(event) => update("registrationUrl", event.target.value)}
						placeholder="https://start.visdeg.no/…"
						type="url"
						value={form.registrationUrl}
					/>
				</Field>

				<Field label="Plasser" name="plasser">
					<input
						className={fieldClass}
						id="plasser"
						min={1}
						onChange={(event) => update("capacity", event.target.value)}
						type="number"
						value={form.capacity}
					/>
				</Field>

				<Field label="Status" name="status">
					<select
						className={fieldClass}
						id="status"
						onChange={(event) =>
							update("status", event.target.value as EventStatusId)
						}
						value={form.status}
					>
						{EVENT_STATUSES.map((status) => (
							<option key={status.id} value={status.id}>
								{status.label}
							</option>
						))}
					</select>
				</Field>

				<label className="mt-8 flex items-center gap-3 font-medium text-foreground text-sm">
					<input
						checked={form.allDay}
						className="h-4 w-4"
						onChange={(event) => update("allDay", event.target.checked)}
						type="checkbox"
					/>
					Hele dagen
				</label>
			</div>

			{mode === "create" && (
				<fieldset className="rounded-2xl border border-border bg-muted/30 p-5">
					<legend className="px-1 font-semibold text-foreground text-sm">
						Gjentakelse
					</legend>
					<div className="grid gap-4 md:grid-cols-2">
						<Field label="Mønster" name="monster">
							<select
								className={fieldClass}
								id="monster"
								onChange={(event) =>
									setRepeat(
										event.target.value as RecurrenceFrequencyId | "none"
									)
								}
								value={repeat}
							>
								<option value="none">Ingen gjentakelse</option>
								{RECURRENCE_FREQUENCIES.map((frequency) => (
									<option key={frequency.id} value={frequency.id}>
										{frequency.label}
									</option>
								))}
							</select>
						</Field>
						<Field label="Antall ganger" name="antall-ganger">
							<input
								className={fieldClass}
								disabled={repeat === "none"}
								id="antall-ganger"
								max={52}
								min={1}
								onChange={(event) => setRepeatCount(event.target.value)}
								type="number"
								value={repeatCount}
							/>
						</Field>
					</div>
					<p className="mt-3 text-muted-foreground text-xs">
						Hver forekomst lagres som eget arrangement, slik at enkeltdatoer kan
						endres eller avlyses senere.
					</p>
				</fieldset>
			)}

			<div className="flex flex-wrap gap-3 border-border border-t pt-6">
				<Button disabled={isSaving} size="lg" type="submit">
					{submitLabel(isSaving, mode, "Opprett arrangement")}
				</Button>
				<Button
					onClick={() => navigate({ to: "/admin/arrangementer" })}
					size="lg"
					type="button"
					variant="ghostline"
				>
					Avbryt
				</Button>
			</div>
		</form>
	);
}
