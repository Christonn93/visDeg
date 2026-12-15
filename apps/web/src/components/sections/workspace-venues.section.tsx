import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import {
	CalendarDays,
	Check,
	Coffee,
	Presentation,
	UsersRound,
	Wrench,
} from "lucide-react";
import { SectionTitle } from "../section-title";

const uses = [
	"Kundemøter og arbeidsmøter",
	"Kurs og workshops",
	"Foredrag og faglige samlinger",
	"Nettverkstreff og mindre arrangementer",
	"Kreative aktiviteter og innholdsproduksjon",
] as const;

const happenings = [
	{
		icon: Presentation,
		title: "Markedsføringsmandag",
		text: "En praktisk samling med markedsføring på agendaen. Faglig påfyll, nye idéer og hjelp til å komme videre med egen markedsføring.",
	},
	{
		icon: CalendarDays,
		title: "Innholdsdag",
		text: "Sett av tid til å produsere innhold til dine egne kanaler, sammen med andre som også vil få ting gjort.",
	},
	{
		icon: Wrench,
		title: "Workshops",
		text: "Lær, jobb praktisk og utvikle din egen bedrift. Vi arrangerer workshops innen markedsføring, synlighet og bedriftsutvikling.",
	},
	{
		icon: UsersRound,
		title: "Gründertreff og sosiale samlinger",
		text: "Noen ganger handler det ikke om å lære mest mulig, men om å bli kjent, dele erfaringer og ha det hyggelig sammen.",
	},
	{
		icon: Coffee,
		title: "Mer enn bare en kontorplass",
		text: "Noen å spise lunsj med, diskutere en idé med eller slå av en prat med. Du trenger ikke være kunde hos VisDEG for å være en del av miljøet vårt.",
	},
] as const;

/**
 * Resten av lokalinnholdet: møterom og utleie, «dette skjer hos oss» og en
 * invitasjon til å komme innom. Overskriftene er de samme som på den gamle
 * visdeg.no/lokalene-siden.
 */
export function WorkspaceVenuesSection() {
	return (
		<>
			<section className="mx-auto max-w-6xl px-5 py-20">
				<SectionTitle
					sub="Trenger du et sted å samle kunder, samarbeidspartnere eller deltakere? Hos oss finner du både møterom og større lokaler til ulike aktiviteter."
					title={
						<>
							Møterom og lokaler til{" "}
							<span className="text-primary">arrangementer</span>
						</>
					}
				/>
				<ul className="mx-auto mt-10 grid max-w-3xl gap-3 sm:grid-cols-2">
					{uses.map((use) => (
						<li
							className="flex items-center gap-3 rounded-xl border border-border bg-card px-5 py-4 text-foreground"
							key={use}
						>
							<Check
								aria-hidden="true"
								className="h-4 w-4 shrink-0 text-primary"
							/>
							{use}
						</li>
					))}
				</ul>
				<p className="mx-auto mt-8 max-w-2xl text-center text-muted-foreground">
					Ta kontakt med oss, så finner vi ut hva som passer til ditt behov. Vi
					kan også arrangere ting sammen med deg.
				</p>
				<div className="mt-8 text-center">
					<Link
						className={buttonClass({ size: "lg", variant: "plum" })}
						to="/kontakt"
					>
						Hør om ledige lokaler
					</Link>
				</div>
			</section>

			<section className="mx-auto max-w-6xl px-5 py-20">
				<SectionTitle
					sub="Vi vil at lokalene skal være et sted det skjer noe – både faglig og sosialt. Arrangementene påvirker ikke jobbingen i kontordelen."
					title={
						<>
							Dette skjer <span className="text-primary">hos oss</span>
						</>
					}
				/>
				<div className="mt-10 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{happenings.map((item) => (
						<article
							className="rounded-2xl border border-border bg-card p-7"
							key={item.title}
						>
							<div className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary">
								<item.icon className="h-6 w-6" />
							</div>
							<h3 className="mt-5 font-bold text-heading text-xl">
								{item.title}
							</h3>
							<p className="mt-2 text-muted-foreground text-sm leading-relaxed">
								{item.text}
							</p>
						</article>
					))}
				</div>
				<div className="mt-10 text-center">
					<Link
						className={buttonClass({ size: "lg", variant: "ghostline" })}
						to="/events"
					>
						Se kalenderen
					</Link>
				</div>
			</section>
		</>
	);
}
