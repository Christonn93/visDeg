import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { Sprig } from "../brand/sprig";

/**
 * «Markedsføring trenger ikke være så høytidelig» og «Det ekte er ofte det
 * beste» – verdiene fra den eksisterende om-oss-siden. Mørk seksjon, som
 * før, så Om oss får et visuelt skille mellom metode og verdier.
 */
export function AboutValuesSection() {
	return (
		<section className="surface-dark border-border border-y py-24">
			<div className="mx-auto max-w-5xl px-5">
				<Sprig className="mx-auto h-20 w-auto rotate-[12deg] opacity-80" />
				<h2 className="mt-8 text-center font-bold text-3xl text-heading md:text-4xl">
					Markedsføring trenger ikke være så høytidelig
				</h2>
				<p className="mx-auto mt-5 max-w-2xl text-center text-lg text-muted-foreground leading-relaxed">
					Vi tror på strategi. Vi tror på planer. Men markedsføring trenger ikke
					å være komplisert for å være god, og du trenger ikke gjøre alt andre
					gjør.
				</p>
				<div className="mt-14 grid gap-10 md:grid-cols-2">
					<div>
						<h3 className="font-bold text-2xl text-heading">
							Din måte kan fungere
						</h3>
						<p className="mt-4 text-muted-foreground leading-relaxed">
							Noen elsker å stå foran kamera. Andre vil helst slippe. Noen vil
							ha en detaljert plan for tre måneder. Andre trenger bare å vite
							hva de skal gjøre på mandag. For oss handler god markedsføring om
							å finne din måte – og faktisk få den gjort.
						</p>
					</div>
					<div>
						<h3 className="font-bold text-2xl text-heading">
							Det ekte er ofte det beste
						</h3>
						<p className="mt-4 text-muted-foreground leading-relaxed">
							Det gjelder mennesker. Det gjelder bedrifter. Vi vil ikke gjøre
							bedriften din mer lik alle andres, men hjelpe deg å finne fram til
							det som allerede er bra – gjøre det tydeligere og få flere av de
							riktige menneskene til å oppdage det.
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
			</div>
		</section>
	);
}
