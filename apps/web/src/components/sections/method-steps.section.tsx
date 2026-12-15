import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { Cog, Compass, Gem, TrendingUp } from "lucide-react";

const steps = [
	{
		n: 1,
		title: "SIKKER",
		icon: Compass,
		text: "Bli trygg på hvem du er, hvem du hjelper og hvorfor de skal velge deg.",
		turquoise: false,
	},
	{
		n: 2,
		title: "KLAR",
		icon: Gem,
		text: "Slip budskapet ditt og lag en enkel plan du faktisk klarer å følge.",
		turquoise: true,
	},
	{
		n: 3,
		title: "GJØR",
		icon: Cog,
		text: "Lag innhold, publiser og vær synlig – med struktur og rutiner.",
		turquoise: false,
	},
	{
		n: 4,
		title: "VOKS",
		icon: TrendingUp,
		text: "Mål, lær og juster. Små forbedringer gir stor vekst over tid.",
		turquoise: true,
	},
];

export function MethodStepsSection({ id }: { id?: string }) {
	return (
		<section
			aria-labelledby="metode-steg"
			className="mx-auto max-w-6xl scroll-mt-24 px-5 py-24"
			id={id}
		>
			<div className="mx-auto mb-14 max-w-2xl text-center">
				<p className="font-medium text-primary text-sm uppercase tracking-[0.2em]">
					VisDEG-metoden
				</p>
				<h2
					className="mt-4 font-bold text-3xl text-heading md:text-4xl"
					id="metode-steg"
				>
					Slik jobber vi – i{" "}
					<span className="text-gradient-brand">riktig rekkefølge</span>
				</h2>
				<p className="mt-4 text-muted-foreground">
					Markedsføring blir enklere når du gjør ting i riktig rekkefølge.
					SIKKER, KLAR, GJØR og VOKS er de fire stegene vi jobber etter.
				</p>
			</div>
			<div className="relative grid gap-8 md:grid-cols-4">
				<div className="absolute top-10 right-0 left-0 hidden h-px bg-gradient-brand opacity-50 md:block" />
				{steps.map((s) => (
					<div className="relative text-center" key={s.n}>
						<div
							className={`relative mx-auto grid h-20 w-20 place-items-center rounded-full border-2 bg-background font-display font-extrabold text-3xl ${s.turquoise ? "border-secondary text-primary shadow-glow-turquoise" : "border-primary text-primary shadow-glow-plum"}`}
						>
							{s.n}
						</div>
						<div className="mt-8 rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/50">
							<s.icon
								className="mx-auto h-12 w-12 text-primary"
								strokeWidth={1.5}
							/>
							<h3 className="mt-5 font-extrabold text-2xl text-heading tracking-wider">
								{s.title}
							</h3>
							<p className="mt-3 text-muted-foreground text-sm">{s.text}</p>
						</div>
					</div>
				))}
			</div>
			<div className="mt-20 text-center">
				<Link
					className={buttonClass({ variant: "turquoise", size: "lg" })}
					to="/kontakt"
				>
					Start med steg 1
				</Link>
			</div>
		</section>
	);
}
