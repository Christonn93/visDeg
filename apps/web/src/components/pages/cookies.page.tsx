import { Link } from "@tanstack/react-router";
import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { BUSINESS } from "@/lib/structured-data";
import { Breadcrumbs } from "../breadcrumbs";
import { ConsentSettings } from "../consent/consent-settings";
import { CookieTable } from "../cookie-table";
import { PageHero } from "../page-hero";

export function CookiesPage() {
	return (
		<>
			<PageHero
				eyebrow="Cookies"
				title={
					<>
						Informasjonskapsler og <span className="text-primary">lagring</span>
					</>
				}
			>
				Vi bruker så lite som mulig. Alt som ikke er strengt nødvendig, er
				avslått til du sier ja.
			</PageHero>
			<Breadcrumbs items={BREADCRUMBS.cookies} />

			<div className="mx-auto max-w-4xl px-5 py-16">
				<div className="space-y-4 text-muted-foreground">
					<p>
						Informasjonskapsler (cookies) er små filer et nettsted kan lagre i
						nettleseren din. Vi bruker dem bare der de trengs, og vi selger
						aldri opplysninger videre.
					</p>
					<p>
						Nødvendig lagring er unntatt samtykke etter ekomloven § 3-15 fordi
						nettstedet ikke fungerer uten. Alt annet krever at du aktivt sier
						ja, og du kan trekke samtykket like enkelt som du ga det.
					</p>
				</div>

				<h2 className="mt-12 font-bold font-display text-2xl text-heading">
					Dette lagres i dag
				</h2>
				<p className="mt-3 max-w-2xl text-muted-foreground">
					Vi bruker ingen annonseringspiksler, og vi har ingen innebygde
					YouTube-, kart- eller sosiale medier-vinduer som laster av seg selv.
					Google Analytics er slått på, men lastes først når du har samtykket
					til statistikk – og da kan du trekke samtykket like enkelt igjen.
				</p>

				<div className="mt-6">
					<CookieTable />
				</div>
				<p className="mt-4 text-muted-foreground text-sm">
					Informasjonskapsler satt av Cloudflare er en del av driften og kan
					ikke slås av. Innloggingskapselen settes bare når du logger inn på{" "}
					<Link className="font-semibold text-primary underline" to="/login">
						/login
					</Link>
					, som er for redaktører.
				</p>
				<p className="mt-3 text-muted-foreground text-sm">
					Betaling og abonnement håndteres av Polar. Starter du en betaling,
					skjer den på polar.sh, og informasjonskapslene som trengs for å
					gjennomføre kjøpet er strengt nødvendige. Vi lagrer ingen
					kortopplysninger selv.
				</p>

				<section className="scroll-mt-24 pt-14" id="innstillinger">
					<h2 className="mb-6 font-bold font-display text-2xl text-heading">
						Endre samtykke
					</h2>
					<ConsentSettings />
				</section>

				<h2 className="mt-14 font-bold font-display text-2xl text-heading">
					Spørsmål
				</h2>
				<p className="mt-3 text-muted-foreground">
					Lurer du på hva vi lagrer, eller vil du ha innsyn eller sletting?
					Skriv til{" "}
					<a
						className="font-semibold text-primary underline"
						href={`mailto:${BUSINESS.email}`}
					>
						{BUSINESS.email}
					</a>
					. Behandlingen er beskrevet i{" "}
					<Link
						className="font-semibold text-primary underline"
						to="/personvern"
					>
						personvernerklæringen
					</Link>
					.
				</p>
			</div>
		</>
	);
}
