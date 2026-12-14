import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@visDeg/ui/components/card";
import { Quote } from "lucide-react";
import { useTRPC } from "@/utils/trpc";
import { SectionTitle } from "../section-title";

/**
 * Startinnhold til den første historien er publisert i /admin/fortellinger.
 * Sitater hentet fra den eksisterende visdeg.no-siden – ikke diktet opp.
 */
const FALLBACK_STORIES = [
	{
		id: "fallback-1",
		name: "Caroline Wenche",
		company: "Finere hjem",
		quote:
			"Fikk god hjelp av VisDEG-jentene til min markedsføring. Nye ideer, masse inspirasjon og forslag til ulike fokusområder. Veldig glad jeg tok kontakt!",
		imageUrl: null,
		sortOrder: 0,
	},
	{
		id: "fallback-2",
		name: "Linda",
		company: "Visuell Vekst",
		quote:
			"Jeg har brukt VisDEG til å ta bedriftsbilder. De gjorde det lett og gøy, og bildene ble kjempefine! Jeg anbefaler VisDEG på det varmeste.",
		imageUrl: null,
		sortOrder: 1,
	},
	{
		id: "fallback-3",
		name: "Karianne B. Braathen",
		company: "Norges første Creatrix transformolog",
		quote:
			"Anja og Marit er dedikert og kom med gode innspill på hvordan min virksomhet best burde formulere seg. Jeg fikk gode tips og råd og vi vil jobbe sammen igjen.",
		imageUrl: null,
		sortOrder: 2,
	},
];

/**
 * Kundehistorier fra databasen. Uten publiserte historier skjules hele
 * seksjonen, så forsiden aldri viser tomme sitater.
 */
export function TestimonialsSection() {
	const trpc = useTRPC();
	const { data: stories } = useQuery(trpc.content.stories.queryOptions());

	const items = stories && stories.length > 0 ? stories : FALLBACK_STORIES;

	return (
		<section className="surface-dark border-border border-y py-24">
			<div className="mx-auto max-w-6xl px-5">
				<SectionTitle
					sub="Noen av dem vi har hjulpet. Det ekte er ofte det beste."
					title={
						<>
							Bedre med en <span className="text-secondary">makker</span>
						</>
					}
				/>
				<div className="grid gap-5 md:grid-cols-3">
					{items.map((story) => (
						<Card className="border-border bg-card" key={story.id}>
							<CardContent className="flex h-full flex-col p-7">
								<Quote
									aria-hidden="true"
									className="mb-4 h-8 w-8 text-secondary"
								/>
								<p className="flex-1 text-muted-foreground">«{story.quote}»</p>
								<div className="mt-6 flex items-center gap-3 border-border border-t pt-4">
									{story.imageUrl ? (
										<img
											alt={`${story.name}${story.company ? `, ${story.company}` : ""}`}
											className="h-10 w-10 rounded-full object-cover"
											height={80}
											loading="lazy"
											src={story.imageUrl}
											width={80}
										/>
									) : null}
									<div>
										<p className="font-semibold text-foreground">
											{story.name}
										</p>
										{story.company ? (
											<p className="text-primary text-sm">{story.company}</p>
										) : null}
									</div>
								</div>
							</CardContent>
						</Card>
					))}
				</div>
			</div>
		</section>
	);
}
