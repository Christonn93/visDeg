import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { MapPin } from "lucide-react";
import { BUSINESS } from "@/lib/structured-data";
import { Sprig } from "../brand/sprig";

/** Innledningen til lokalene: hvor de er, og hva de er. */
export function WorkspaceIntroSection() {
	return (
		<section className="mx-auto max-w-4xl px-5 py-16">
			<p className="font-medium text-primary text-sm uppercase tracking-[0.2em]">
				Vi har egne lokaler på Pindsle i Sandefjord
			</p>
			<h2 className="mt-3 font-bold text-3xl text-heading md:text-4xl">
				Et sted å jobbe, møtes og bli kjent
			</h2>
			<p className="mt-6 text-lg text-muted-foreground leading-relaxed">
				Her ønsker vi å skape et sted hvor folk kan jobbe, møtes, lære, dele
				erfaringer og inspirere hverandre. Enten du trenger en fast kontorplass,
				et sted å jobbe innimellom, et møterom eller har lyst til å delta på et
				arrangement, er du hjertelig velkommen.
			</p>
			<p className="mt-4 text-muted-foreground leading-relaxed">
				Hos oss trenger du ikke ha en stor bedrift, masse erfaring eller kjenne
				noen fra før. Her er det plass til både ferske gründere, etablerte
				bedriftseiere og deg som bare savner noen å dele arbeidsdagen med.
			</p>
		</section>
	);
}

/** «Kom gjerne innom» – adresse og en enkel vei til å avtale visning. */
export function WorkspaceVisitSection() {
	return (
		<section className="mx-auto max-w-4xl px-5 py-20">
			<div className="relative overflow-hidden rounded-3xl border border-border bg-mesh p-8 md:p-12">
				<Sprig className="pointer-events-none absolute -top-6 -right-4 h-36 w-auto rotate-[18deg] opacity-70" />
				<h2 className="font-bold text-3xl text-heading md:text-4xl">
					Kom gjerne innom!
				</h2>
				<p className="mt-4 max-w-xl text-muted-foreground leading-relaxed">
					Er du nysgjerrig på lokalene eller lurer på om en kontorplass kan være
					noe for deg? Ta kontakt for å avtale en liten omvisning. Du er også
					hjertelig velkommen til å bli kjent med oss på et av arrangementene
					våre.
				</p>
				<p className="mt-6 flex items-start gap-2 font-semibold text-heading">
					<MapPin
						aria-hidden="true"
						className="mt-1 h-5 w-5 shrink-0 text-primary"
					/>
					<span>
						{BUSINESS.name}
						<br />
						Hinderveien 5b, Pindsle
						<br />
						{BUSINESS.postalCode} {BUSINESS.city}
					</span>
				</p>
				<Link
					className={buttonClass({
						className: "mt-8 w-fit",
						size: "lg",
						variant: "plum",
					})}
					to="/kontakt"
				>
					Ta kontakt
				</Link>
			</div>
		</section>
	);
}
