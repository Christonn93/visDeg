"use client";

import { Button } from "@visDeg/ui/components/button";
import { Check } from "lucide-react";
import { useEffect, useId, useState } from "react";

import { useConsent } from "@/hooks/use-consent";
import {
	acceptAll,
	type ConsentCategory,
	type ConsentChoices,
	type ConsentRecord,
	DENY_ALL,
	denyAll,
	saveConsent,
	withdrawConsent,
} from "@/lib/consent";

export const CONSENT_CATEGORY_INFO: {
	id: ConsentCategory;
	label: string;
	description: string;
	required?: boolean;
}[] = [
	{
		id: "analytics",
		label: "Statistikk",
		description:
			"Anonym statistikk for å se hvilke sider som brukes. Vi bruker cookieless analyse som ikke lagrer noe på enheten din.",
	},
	{
		id: "marketing",
		label: "Markedsføring",
		description:
			"Piksler og annonsering som måler effekt av kampanjer. Brukes ikke i dag.",
	},
	{
		id: "embeds",
		label: "Innebygd innhold",
		description:
			"YouTube, Google Maps og innlegg fra Instagram eller Facebook. Tredjeparten setter egne informasjonskapsler når du godtar.",
	},
];

function consentStatusText(
	savedAt: string | null,
	record: ConsentRecord | null
): string {
	if (savedAt) {
		const when = new Date(savedAt).toLocaleString("nb-NO", {
			timeZone: "Europe/Oslo",
		});
		return `Valget er lagret ${when}.`;
	}
	if (record) {
		return "Valget ditt er lagret.";
	}
	return "Du har ikke tatt stilling ennå – alt valgfritt er avslått.";
}

export function ConsentSettings() {
	const record = useConsent();
	const [choices, setChoices] = useState<ConsentChoices>(
		record?.choices ?? DENY_ALL
	);
	const [savedAt, setSavedAt] = useState<string | null>(null);
	const groupId = useId();

	useEffect(() => {
		setChoices(record?.choices ?? DENY_ALL);
	}, [record?.choices]);

	function toggle(category: ConsentCategory, value: boolean) {
		setChoices((current) => ({ ...current, [category]: value }));
	}

	return (
		<div className="rounded-2xl border border-border bg-card p-6 md:p-8">
			<h2 className="font-bold font-display text-heading text-xl">Dine valg</h2>
			<p className="mt-2 text-muted-foreground text-sm">
				Nødvendig lagring er alltid på, fordi nettstedet ikke virker uten. Alt
				annet er avslått til du sier ja. Du kan endre valget når som helst.
			</p>

			<div className="mt-6 space-y-5">
				<div className="flex gap-3 rounded-xl border border-border bg-muted/40 p-4">
					<span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-primary text-primary-foreground">
						<Check aria-hidden="true" className="h-3 w-3" />
					</span>
					<div>
						<p className="font-semibold text-foreground text-sm">Nødvendig</p>
						<p className="mt-0.5 text-muted-foreground text-sm">
							Sikkerhet, innlogging for redaktører og lagring av samtykket ditt.
							Kan ikke slås av.
						</p>
					</div>
				</div>

				<fieldset>
					<legend className="sr-only">Valgfrie kategorier</legend>
					<div className="space-y-3">
						{CONSENT_CATEGORY_INFO.map((category) => {
							const id = `${groupId}-${category.id}`;
							return (
								<div className="flex gap-3 p-1" key={category.id}>
									<input
										checked={choices[category.id]}
										className="mt-1 h-5 w-5 shrink-0 accent-primary"
										id={id}
										onChange={(event) =>
											toggle(category.id, event.target.checked)
										}
										type="checkbox"
									/>
									<label htmlFor={id}>
										<span className="block font-semibold text-foreground text-sm">
											{category.label}
										</span>
										<span className="mt-0.5 block text-muted-foreground text-sm">
											{category.description}
										</span>
									</label>
								</div>
							);
						})}
					</div>
				</fieldset>
			</div>

			<div className="mt-7 flex flex-wrap items-center gap-3">
				<Button
					onClick={() => {
						const saved = saveConsent(choices);
						setSavedAt(saved.updatedAt);
					}}
					size="lg"
				>
					Lagre valg
				</Button>
				<Button
					onClick={() => {
						const saved = acceptAll();
						setChoices(saved.choices);
						setSavedAt(saved.updatedAt);
					}}
					size="lg"
					variant="ghostline"
				>
					Godta alle
				</Button>
				<Button
					onClick={() => {
						denyAll();
						setChoices(DENY_ALL);
						setSavedAt(null);
					}}
					size="lg"
					variant="ghostline"
				>
					Avvis alle
				</Button>
				{record && (
					<Button
						onClick={() => {
							withdrawConsent();
							setSavedAt(null);
						}}
						size="lg"
						variant="ghostline"
					>
						Trekk tilbake samtykket
					</Button>
				)}
			</div>

			<p aria-live="polite" className="mt-4 text-muted-foreground text-sm">
				{consentStatusText(savedAt, record)}
			</p>
		</div>
	);
}
