import { Link } from "@tanstack/react-router";
import { Badge } from "@visDeg/ui/components/badge";
import { buttonClass } from "@visDeg/ui/components/button";
import { Card, CardContent } from "@visDeg/ui/components/card";
import { Check } from "lucide-react";
import type { Offering } from "@/data/offerings";
import { CardDecoration } from "./card-decoration";
import type { CardDecorationKind } from "./card-decoration.types";

export function OfferingCard({
	offering,
	decoration,
}: {
	offering: Offering;
	decoration?: CardDecorationKind;
}) {
	return (
		<Card className="relative isolate h-full overflow-hidden border-border bg-card">
			{decoration ? <CardDecoration kind={decoration} /> : null}
			<CardContent className="flex h-full flex-col p-7">
				<div className="flex items-center justify-between gap-3">
					<Badge variant="outline">{offering.category}</Badge>
					{offering.featured ? (
						<Badge className="bg-secondary text-secondary-foreground">
							Populær
						</Badge>
					) : null}
				</div>

				<h3 className="mt-5 font-bold font-display text-heading text-xl">
					{offering.name}
				</h3>
				<p className="mt-1 font-medium text-primary text-sm">
					{offering.tagline}
				</p>
				<p className="mt-3 text-muted-foreground text-sm">
					{offering.description}
				</p>

				<ul className="mt-5 flex-1 space-y-2">
					{offering.includes.map((item) => (
						<li className="flex gap-2 text-muted-foreground text-sm" key={item}>
							<Check
								aria-hidden="true"
								className="mt-0.5 h-4 w-4 shrink-0 text-primary"
							/>
							{item}
						</li>
					))}
				</ul>

				<div className="mt-6 border-border border-t pt-5">
					<p className="font-bold font-display text-2xl text-heading">
						{offering.price}
					</p>
					<p className="mt-1 text-muted-foreground text-xs">
						{offering.priceNote}
					</p>
					<Link
						className={buttonClass({
							className: "mt-4 w-full",
							variant: offering.featured ? "turquoise" : "plum",
						})}
						to={offering.cta.to}
					>
						{offering.cta.label}
					</Link>
				</div>
			</CardContent>
		</Card>
	);
}
