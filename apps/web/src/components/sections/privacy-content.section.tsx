import { Link } from "@tanstack/react-router";

export function PrivacyContentSection() {
	return (
		<section className="mx-auto max-w-3xl px-5 pb-24">
			<div className="prose max-w-none space-y-6 text-muted-foreground">
				<p className="text-foreground text-lg">
					Vi tar personvernet ditt på alvor. Opplysninger du deler med oss
					brukes kun for å svare på henvendelser og levere tjenestene vi har
					avtalt.
				</p>

				<div>
					<h2 className="font-bold text-heading text-xl">
						Hvilke opplysninger vi samler inn
					</h2>
					<p className="mt-2">
						Når du kontakter oss via skjema, e-post eller telefon, kan vi lagre
						navn, e-postadresse, telefonnummer og meldingen du sender. Vi lagrer
						også enkle besøksstatistikker (anonymisert) for å forbedre
						nettstedet.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">
						Hvordan vi bruker opplysningene
					</h2>
					<p className="mt-2">
						Opplysningene brukes utelukkende for å besvare henvendelsen din,
						inngå og oppfylle avtaler, og for å forbedre tjenestene våre. Vi
						selger eller deler aldri personopplysninger med tredjeparter uten at
						du har samtykket.
					</p>
					<p className="mt-2">
						Meldinger som sendes via skjemaet leveres med e-postleverandøren
						Resend. De behandler opplysningene på vår instruks og bruker dem
						ikke til egne formål.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">
						Lagring og sletting
					</h2>
					<p className="mt-2">
						Vi lagrer opplysningene så lenge det er nødvendig for formålet de
						ble samlet inn for, eller så lenge loven krever det. Du kan når som
						helst be oss slette opplysningene dine.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">Kundehistorier</h2>
					<p className="mt-2">
						Sender du inn en historie via skjemaet, lagrer vi navn, eventuell
						bedrift, e-postadressen du oppgir og teksten du skriver. Historien
						publiseres ikke før vi har godkjent den, og du kan når som helst be
						oss fjerne den igjen.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">
						Informasjonskapsler og statistikk
					</h2>
					<p className="mt-2">
						Vi bruker ingen annonseringspiksler. Google Analytics brukes til
						besøksstatistikk, men lastes bare hvis du samtykker – ellers lagres
						ingenting på enheten din. Innlogging for redaktører bruker en
						nødvendig øktkapsel. Se hvilke kapsler som brukes, og endre
						samtykket ditt, på{" "}
						<Link
							className="font-medium text-foreground underline"
							to="/cookies"
						>
							siden om cookies
						</Link>
						.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">Dine rettigheter</h2>
					<p className="mt-2">
						Du har rett til innsyn, retting og sletting av personopplysningene
						vi har om deg. Ta kontakt på{" "}
						<span className="font-medium text-foreground">post@visdeg.no</span>{" "}
						dersom du ønsker å bruke rettighetene dine.
					</p>
				</div>

				<div>
					<h2 className="font-bold text-heading text-xl">Kontakt</h2>
					<p className="mt-2">
						Spørsmål om personvern kan rettes til{" "}
						<span className="font-medium text-foreground">post@visdeg.no</span>.
					</p>
				</div>
			</div>
		</section>
	);
}
