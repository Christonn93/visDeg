import { createFileRoute } from "@tanstack/react-router";
import { Button } from "@visDeg/ui/components/button";
import { CheckCircle2, CreditCard } from "lucide-react";
import { toast } from "sonner";

import { authClient } from "@/lib/auth-client";

/**
 * Betaling og abonnement er isolert her, slik at resten av admin ikke er
 * avhengig av Polar.
 */
export const Route = createFileRoute("/_auth/betaling")({
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	beforeLoad: async () => {
		try {
			const { data } = await authClient.customer.state();
			const hasProSubscription = (data?.active_subscriptions.length ?? 0) > 0;
			return { hasProSubscription };
		} catch (error) {
			// Polar kan mangle konfigurasjon; da skal ikke siden krasje.
			console.error("Kunne ikke hente abonnementsstatus", error);
			return { hasProSubscription: false };
		}
	},
	component: BillingPage,
});

function BillingPage() {
	const { session, hasProSubscription } = Route.useRouteContext();

	return (
		<div className="mx-auto max-w-2xl px-5 py-16">
			<p className="font-medium text-primary text-sm uppercase tracking-[0.16em]">
				Betaling
			</p>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Abonnement
			</h1>
			<p className="mt-2 text-muted-foreground">
				Innlogget som {session.data?.user.email}.
			</p>

			<div className="mt-8 rounded-2xl border border-border bg-card p-7">
				<div className="flex items-center gap-3">
					<CreditCard aria-hidden="true" className="h-6 w-6 text-primary" />
					<p className="font-bold font-display text-heading text-lg">
						{hasProSubscription ? "Pro" : "Ingen aktivt abonnement"}
					</p>
				</div>

				{hasProSubscription ? (
					<p className="mt-3 flex items-start gap-2 text-muted-foreground text-sm">
						<CheckCircle2
							aria-hidden="true"
							className="mt-0.5 h-4 w-4 shrink-0 text-primary"
						/>
						Abonnementet er aktivt. Endre kort eller si opp via kundeportalen.
					</p>
				) : (
					<p className="mt-3 text-muted-foreground text-sm">
						Betaling håndteres av Polar. Du blir sendt videre til deres
						betalingsside.
					</p>
				)}

				<div className="mt-6">
					{hasProSubscription ? (
						<Button
							onClick={async function openPortal() {
								try {
									await authClient.customer.portal();
								} catch {
									toast.error("Kunne ikke åpne kundeportalen. Prøv igjen.");
								}
							}}
							size="lg"
						>
							Administrer abonnement
						</Button>
					) : (
						<Button
							onClick={async function startCheckout() {
								try {
									await authClient.checkout({ slug: "pro" });
								} catch {
									toast.error("Kunne ikke starte betalingen. Prøv igjen.");
								}
							}}
							size="lg"
						>
							Oppgrader
						</Button>
					)}
				</div>
			</div>

			<p className="mt-6 text-muted-foreground text-xs">
				Betalingen gjennomføres på polar.sh. Informasjonskapsler som trengs for
				å gjennomføre kjøpet er strengt nødvendige. Se{" "}
				<a className="font-semibold text-primary underline" href="/cookies">
					cookies og samtykke
				</a>
				.
			</p>
		</div>
	);
}
