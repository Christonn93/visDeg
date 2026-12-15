import { Link } from "@tanstack/react-router";
import { Card, CardContent } from "@visDeg/ui/components/card";
import { ArrowRight, GraduationCap, Handshake, Users } from "lucide-react";
import { CardDecoration, decorationFor } from "../card/card-decoration";
import { SectionTitle } from "../section-title";

const entrances = [
	{
		icon: GraduationCap,
		kicker: "Læring",
		title: "Jeg vil lære selv",
		text: "Kurs, arbeidshefter, workshops og faglig påfyll. Du får kunnskap, verktøy og trygghet til å gjøre jobben selv.",
		examples: ["Kurs", "Workshops", "Arbeidshefter"],
		cta: "Se kurs og workshops",
		to: "/tjenester",
	},
	{
		icon: Users,
		kicker: "Fellesskap",
		title: "Jeg vil gjøre det sammen med dere",
		text: "Sparring og praktisk samarbeid. Starthjelpen, VIP-dag, VIP-makker, Makkerklubben og arbeidsdager – vi finner rytmen sammen.",
		examples: ["Starthjelpen", "VIP-dag", "VIP-makker", "Makkerklubben"],
		cta: "Se hvordan vi jobber sammen",
		to: "/om-oss",
		hash: "metoden",
	},
	{
		icon: Handshake,
		kicker: "Hjelp",
		title: "Jeg vil ha hjelp til å få det gjort",
		text: "Foto, innholdsproduksjon og løpende markedsføringshjelp. Vi tar hele eller deler av jobben, så du får tid til det du brenner for.",
		examples: ["Foto", "Innhold", "Løpende hjelp"],
		cta: "Se tjenester og priser",
		to: "/tjenester",
	},
] as const;

export function EntrancesSection() {
	return (
		<section className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24" id="hjelp">
			<SectionTitle
				sub="Hjelp, læring og fellesskap – velg inngangen som passer deg. Hjelpen tilpasses behov, ambisjoner, økonomi og hverdag."
				title={
					<>
						Hvordan vil du ha <span className="text-primary">hjelp?</span>
					</>
				}
			/>
			<div className="grid gap-6 md:grid-cols-3">
				{entrances.map((entrance, index) => (
					<Card
						className="group relative isolate flex flex-col overflow-hidden border-border bg-card transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
						key={entrance.title}
					>
						<CardDecoration kind={decorationFor(index)} />
						<CardContent className="flex h-full flex-col p-8">
							<div className="flex items-start justify-between gap-4">
								<div className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
									<entrance.icon className="h-6 w-6" />
								</div>
								<span className="font-semibold text-muted-foreground text-xs uppercase tracking-[0.18em]">
									{entrance.kicker}
								</span>
							</div>

							<h3 className="mt-6 font-bold text-heading text-xl">
								{entrance.title}
							</h3>
							<p className="mt-3 flex-1 text-muted-foreground text-sm leading-relaxed">
								{entrance.text}
							</p>

							<ul className="mt-6 flex flex-wrap gap-2">
								{entrance.examples.map((example) => (
									<li
										className="rounded-full bg-muted px-3 py-1 font-medium text-muted-foreground text-xs"
										key={example}
									>
										{example}
									</li>
								))}
							</ul>

							<Link
								className="mt-6 inline-flex items-center gap-2 font-semibold text-primary text-sm hover:text-primary/80"
								hash={"hash" in entrance ? entrance.hash : undefined}
								to={entrance.to}
							>
								{entrance.cta}
								<ArrowRight className="h-4 w-4" />
							</Link>
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	);
}
