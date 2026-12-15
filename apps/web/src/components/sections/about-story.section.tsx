import { HeartSymbol } from "../brand/heart-symbol";

/**
 * «Hvorfor visDEG?» – historien fra den eksisterende visdeg.no-siden, lett
 * forkortet. Den står først på Om oss, før metoden og menneskene.
 */
export function AboutStorySection() {
	return (
		<section className="mx-auto max-w-4xl px-5 py-16">
			<HeartSymbol className="h-12 w-12" />
			<p className="mt-6 font-medium text-primary text-sm uppercase tracking-[0.2em]">
				Hvorfor visDEG?
			</p>
			<h2 className="mt-3 font-bold text-3xl text-heading md:text-4xl">
				Det hjelper å ha en makker
			</h2>
			<p className="mt-6 text-lg text-muted-foreground leading-relaxed">
				Vis DEG startet egentlig med noe vi selv hadde erfart: Det er mye
				enklere å få ting gjort når du har noen å sparre med.
			</p>
			<p className="mt-4 text-muted-foreground leading-relaxed">
				For selv om du kan mye om det du driver med, er det ikke alltid like
				lett å se din egen bedrift utenfra. Hva skal du prioritere? Hva skal du
				si? Hva bør du droppe? Og må du virkelig begynne å danse på Instagram
				nå?
			</p>
			<blockquote className="mt-8 border-primary border-l-4 pl-5 font-display text-primary text-xl md:text-2xl">
				Det hjelper å ha en makker. Det er nettopp det vi ønsker å være.
			</blockquote>
		</section>
	);
}
