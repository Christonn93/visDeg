import type { ReactNode } from "react";
import { HeartSymbol } from "../brand/heart-symbol";
import { Sprig } from "../brand/sprig";
import { Wave } from "../brand/wave";
import type { CardDecorationKind } from "./card-decoration.types";

/**
 * Dekor i bakgrunnen på *noen* kort, ikke alle. Tre former fra brandguiden
 * (hjerte/V, kvist, bølge) går på rundgang, så gridet får litt variasjon uten
 * at noe kort blir et bilde. Posisjonen er absolutt inni kortet, med lav
 * opasitet og `pointer-events-none`, så den aldri er i veien for innholdet.
 *
 * Ingen animasjon her: dette er bakgrunn, ikke noe som skal trekke
 * oppmerksomhet. `Wave` får derfor `animated={false}`.
 */
const STYLES: Record<CardDecorationKind, { box: string; element: string }> = {
	wave: {
		box: "right-0 -bottom-1 w-[70%] opacity-50",
		element: "",
	},
	sprig: {
		box: "-top-4 -right-3 opacity-30",
		element: "h-28 w-auto",
	},
	heart: {
		box: "-bottom-6 -right-5 opacity-[0.1]",
		element: "h-28 w-auto",
	},
};

const RENDER: Record<CardDecorationKind, (className: string) => ReactNode> = {
	wave: () => <Wave animated={false} />,
	sprig: (className) => <Sprig className={className} />,
	heart: (className) => <HeartSymbol className={className} />,
};

export function CardDecoration({ kind }: { kind: CardDecorationKind }) {
	const style = STYLES[kind];

	return (
		<div
			aria-hidden="true"
			className={`pointer-events-none absolute -z-10 ${style.box}`}
		>
			{RENDER[kind](style.element)}
		</div>
	);
}

/** Deler tre dekorasjoner på rad uten at to like kort står ved siden av seg. */
export function decorationFor(index: number): CardDecorationKind {
	const kinds: readonly CardDecorationKind[] = ["wave", "sprig", "heart"];
	return kinds[index % kinds.length] ?? "wave";
}
