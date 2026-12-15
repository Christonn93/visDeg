"use client";

import { Link } from "@tanstack/react-router";
import { Button, buttonClass } from "@visDeg/ui/components/button";
import { useEffect, useState } from "react";

import { useConsent } from "@/hooks/use-consent";
import { acceptAll, type ConsentRecord, denyAll } from "@/lib/consent";

/**
 * Vises først når noe faktisk krever samtykke (markedsføringspiksler).
 * Med cookieless statistikk og ingen tredjepartsinnhold trengs den ikke, og da
 * skal den heller ikke forstyrre.
 */
export function ConsentBanner({
	visible,
	onDecided,
}: {
	visible: boolean;
	onDecided?: (record: ConsentRecord) => void;
}) {
	const record = useConsent();
	const [mounted, setMounted] = useState(false);

	useEffect(() => {
		setMounted(true);
	}, []);

	if (!(visible && mounted && record === null)) {
		return null;
	}

	// Valget lagres alltid. `onDecided` er valgfri for kallere som vil reagere.
	const handleAccept = () => {
		const next = acceptAll();
		onDecided?.(next);
	};

	const handleDeny = () => {
		const next = denyAll();
		onDecided?.(next);
	};

	return (
		<div
			aria-describedby="consent-description"
			aria-labelledby="consent-heading"
			className="fixed inset-x-0 bottom-0 z-[60] border-border border-t bg-background/98 p-4 shadow-2xl backdrop-blur"
			role="dialog"
		>
			<div className="mx-auto flex max-w-4xl flex-col gap-4 md:flex-row md:items-center md:justify-between">
				<div>
					<h2
						className="font-bold font-display text-base text-heading"
						id="consent-heading"
					>
						Vi bruker informasjonskapsler
					</h2>
					<p
						className="mt-1 max-w-2xl text-muted-foreground text-sm"
						id="consent-description"
					>
						Nødvendig lagring er alltid på. Statistikk og markedsføring brukes
						bare hvis du sier ja. Du kan endre valget senere via «Endre
						samtykke» nederst på siden.{" "}
						<Link
							className="font-semibold text-primary underline"
							to="/cookies"
						>
							Les mer
						</Link>
					</p>
				</div>
				<div className="flex shrink-0 flex-wrap gap-2">
					<Button onClick={handleAccept} size="lg" variant="turquoise">
						Godta
					</Button>
					<Button onClick={handleDeny} size="lg" variant="ghostline">
						Avvis
					</Button>
					<Link
						className={buttonClass({ size: "lg", variant: "ghost" })}
						hash="innstillinger"
						to="/cookies"
					>
						Tilpass
					</Link>
				</div>
			</div>
		</div>
	);
}
