import { Card, CardContent } from "@visDeg/ui/components/card";
import { Camera, PenLine } from "lucide-react";
import { SectionTitle } from "../section-title";

const perspectives = [
	{
		icon: PenLine,
		title: "Marit er glad i ord",
		text: "Hun liker å finne den gode formuleringen og gjøre budskapet tydelig.",
	},
	{
		icon: Camera,
		title: "Anja er glad i bilder",
		text: "Som fotograf er hun opptatt av det visuelle og hvordan bilder kan fortelle historien og få fram budskapet.",
	},
] as const;

/**
 * «To makkere – to perspektiver». Kort oppsummering av forskjellen mellom
 * Anja og Marit, hentet fra den eksisterende om-oss-siden.
 */
export function AboutPerspectivesSection() {
	return (
		<section className="mx-auto max-w-5xl px-5 py-16">
			<SectionTitle
				sub="Vi er ofte enige om hvor vi skal, men kan diskutere hvilken vei som er smartest for å komme dit. Ord og bilder – to perspektiver på den samme markedsføringen."
				title={
					<>
						To makkere, <span className="text-primary">to perspektiver</span>
					</>
				}
			/>
			<div className="mt-10 grid gap-6 md:grid-cols-2">
				{perspectives.map((item) => (
					<Card className="border-border bg-card" key={item.title}>
						<CardContent className="p-8">
							<div className="grid h-12 w-12 place-items-center rounded-xl bg-accent text-primary">
								<item.icon className="h-6 w-6" />
							</div>
							<h3 className="mt-5 font-bold text-heading text-xl">
								{item.title}
							</h3>
							<p className="mt-2 text-muted-foreground leading-relaxed">
								{item.text}
							</p>
						</CardContent>
					</Card>
				))}
			</div>
		</section>
	);
}
