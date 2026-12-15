import anja from "@/assets/anja.jpg";
import marit from "@/assets/marit.jpg";

const team = [
	{
		img: anja,
		name: "Anja",
		role: "Markedsfører & fotograf",
		text: "Anja har lang erfaring med kommunikasjon, foto og innhold. Hun elsker å få frem det ekte i mennesker og bedrifter – foran og bak kamera.",
		turquoise: false,
	},
	{
		img: marit,
		name: "Marit",
		role: "Markedsfører & rådgiver",
		text: "Marit er strategen som får orden på tankene. Hun hjelper deg å finne ordene, lage planen og holde motivasjonen oppe.",
		turquoise: true,
	},
];

export function TeamSection() {
	return (
		<section className="mx-auto max-w-6xl px-5 py-24">
			<div className="mx-auto max-w-3xl text-center">
				<p className="font-medium text-primary text-sm uppercase tracking-[0.2em]">
					Vi er Anja og Marit
				</p>
				<h2 className="mt-3 font-bold text-3xl text-heading md:text-4xl">
					To markedsførere med ulike styrker
				</h2>
				<p className="mt-5 text-muted-foreground leading-relaxed">
					Vi har begge utdanning innen markedsføring og mange års erfaring med
					kommunikasjon, mennesker, rådgivning, kunder, salg og service. Vi har
					vært ansatte i store og små selskaper, og vi har startet egne
					selskaper – så vi vet hvordan det er å drive en liten bedrift og være
					den som skal holde styr på alt.
				</p>
			</div>

			<div className="mt-16 space-y-24">
				{team.map((t, i) => (
					<div className="grid items-center gap-12 md:grid-cols-2" key={t.name}>
						<div className={i % 2 ? "md:order-2" : ""}>
							<img
								alt={`Portrett av ${t.name}`}
								className={`mx-auto w-full max-w-sm rounded-3xl border border-border ${t.turquoise ? "shadow-glow-turquoise" : "shadow-glow-plum"}`}
								height={1008}
								loading="lazy"
								src={t.img}
								width={800}
							/>
						</div>
						<div>
							<p
								className={`font-medium text-sm uppercase tracking-[0.2em] ${t.turquoise ? "text-primary" : "text-muted-foreground"}`}
							>
								{t.role}
							</p>
							<h3 className="mt-3 font-bold text-4xl text-heading">{t.name}</h3>
							<p className="mt-5 text-lg text-muted-foreground leading-relaxed">
								{t.text}
							</p>
						</div>
					</div>
				))}
			</div>
		</section>
	);
}
