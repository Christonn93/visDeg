import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { Target } from "lucide-react";
import { HeartSymbol } from "../brand/heart-symbol";

export function StorySection() {
	return (
		<section className="surface-dark border-border border-y py-24">
			<div className="mx-auto grid max-w-5xl gap-12 px-5 md:grid-cols-2">
				<div>
					<HeartSymbol className="h-14 w-14" />
					<h3 className="mt-5 font-bold text-2xl text-heading">
						Hvorfor vi startet VisDEG
					</h3>
					<p className="mt-4 text-muted-foreground leading-relaxed">
						Vi vet at markedsføring kan føles som et ork når du står midt i alt
						annet. Derfor jobber vi tett med deg for å gjøre det enklere,
						tydeligere – og litt mer gøy.
					</p>
				</div>
				<div>
					<Target className="h-10 w-10 text-primary" />
					<h3 className="mt-5 font-bold text-2xl text-heading">
						Det vi brenner for
					</h3>
					<p className="mt-4 text-muted-foreground leading-relaxed">
						Vi hjelper deg å finne ut hva du egentlig vil si, og hvordan du får
						budskapet ditt fram og ut i verden. Det ekte er ofte det beste.
					</p>
				</div>
			</div>
			<div className="mt-16 text-center">
				<Link
					className={buttonClass({ variant: "turquoise", size: "lg" })}
					to="/kontakt"
				>
					Bli kjent med oss
				</Link>
			</div>
		</section>
	);
}
