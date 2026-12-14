import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { ArrowRight, Building2, Coffee, UsersRound } from "lucide-react";
import founders from "@/assets/founders.jpg";
import { Leaf } from "../brand/leaf";

const spaces = [
	{
		icon: Building2,
		title: "Makkerbasen",
		text: "Din arbeidsplass og ditt fellesskap. Jobb side om side med andre gründere og småbedrifter i Sandefjord.",
	},
	{
		icon: Coffee,
		title: "Makkeriet",
		text: "Rom for muligheter. Møter, workshops og utleie når du trenger et sted å samle folk.",
	},
	{
		icon: UsersRound,
		title: "Arbeidsdager og arrangementer",
		text: "Faste arbeidsdager og møteplasser der du får gjort ting – og blir kjent med flere.",
	},
] as const;

export function CommunitySection() {
	return (
		<section className="scroll-mt-24 border-border border-b" id="lokaler">
			<div className="mx-auto grid max-w-6xl items-center gap-12 px-5 py-24 md:grid-cols-2">
				<div>
					<p className="font-medium text-primary text-sm uppercase tracking-[0.2em]">
						Lokaler og fellesskap
					</p>
					<h2 className="mt-3 font-bold text-3xl text-heading md:text-4xl">
						Bli kjent med oss, lokalene og fellesskapet
					</h2>
					<p className="mt-5 text-lg text-muted-foreground leading-relaxed">
						I Sandefjord har vi laget et sted der gründere og små bedrifter kan
						jobbe, lære og møte andre. Du kan bruke lokalene uten å kjøpe
						markedsføringstjenester.
					</p>
					<p className="mt-4 font-semibold text-primary">
						Hinderveien 5B · Sandefjord
					</p>
					<p className="mt-1 text-muted-foreground text-sm">
						Ta kontakt for visning og praktisk informasjon om adkomst og
						parkering.
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<Link
							className={buttonClass({ size: "lg", variant: "plum" })}
							to="/kontakt"
						>
							Kom innom <ArrowRight aria-hidden="true" />
						</Link>
						<Link
							className={buttonClass({ size: "lg", variant: "ghostline" })}
							hash="priser"
							to="/tjenester"
						>
							Se priser for lokaler
						</Link>
					</div>
				</div>

				<div className="relative">
					<div className="absolute -inset-4 rounded-3xl bg-gradient-brand opacity-20 blur-2xl" />
					<Leaf className="absolute -top-6 -left-5 z-10 h-12 w-12 -rotate-12 text-secondary" />
					<img
						alt="Anja og Marit, grunnleggerne av VisDEG"
						className="relative w-full rounded-3xl border border-border object-cover shadow-glow-plum"
						height={1008}
						loading="lazy"
						src={founders}
						width={1200}
					/>
					<div className="absolute right-5 bottom-5 rounded-full bg-background/90 px-4 py-2 font-semibold text-foreground text-xs backdrop-blur">
						Anja &amp; Marit
					</div>
				</div>
			</div>

			<div className="mx-auto grid max-w-6xl gap-6 px-5 pb-24 md:grid-cols-3">
				{spaces.map((space) => (
					<div
						className="rounded-2xl border border-border bg-card p-7"
						key={space.title}
					>
						<div className="grid h-11 w-11 place-items-center rounded-xl bg-accent text-primary">
							<space.icon className="h-5 w-5" />
						</div>
						<h3 className="mt-5 font-bold text-heading text-lg">
							{space.title}
						</h3>
						<p className="mt-2 text-muted-foreground text-sm leading-relaxed">
							{space.text}
						</p>
					</div>
				))}
			</div>
		</section>
	);
}
