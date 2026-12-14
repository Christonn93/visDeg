import { createFileRoute, Link, useSearch } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { CheckCircle2 } from "lucide-react";

export const Route = createFileRoute("/betaling_/suksess")({
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	validateSearch: (search: Record<string, unknown>) => ({
		checkout_id:
			typeof search.checkout_id === "string" ? search.checkout_id : undefined,
	}),
	component: CheckoutSuccessPage,
});

function CheckoutSuccessPage() {
	const { checkout_id } = useSearch({ from: "/betaling_/suksess" });

	return (
		<div className="mx-auto max-w-xl px-5 py-24 text-center">
			<CheckCircle2
				aria-hidden="true"
				className="mx-auto h-12 w-12 text-primary"
			/>
			<h1 className="mt-5 font-bold font-display text-3xl text-heading">
				Takk – betalingen er gjennomført
			</h1>
			<p className="mt-3 text-muted-foreground">
				Du får en kvittering på e-post. Abonnementet er aktivt med en gang.
			</p>
			{checkout_id ? (
				<p className="mt-4 text-muted-foreground text-xs">
					Referanse: <span className="font-mono">{checkout_id}</span>
				</p>
			) : null}
			<div className="mt-8 flex flex-wrap justify-center gap-3">
				<Link className={buttonClass({ size: "lg" })} to="/betaling">
					Se abonnement
				</Link>
				<Link
					className={buttonClass({ size: "lg", variant: "ghostline" })}
					to="/"
				>
					Til forsiden
				</Link>
			</div>
		</div>
	);
}
