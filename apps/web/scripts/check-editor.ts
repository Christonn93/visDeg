/**
 * Sjekker Tiptap JSON → markdown uten nettleser.
 * Kjøres med `bun run check:editor`.
 */
import {
	type TiptapNode,
	tiptapJsonToMarkdown,
} from "../src/lib/tiptap-markdown";

let failures = 0;

function check(name: string, actual: unknown, expected: unknown) {
	if (JSON.stringify(actual) === JSON.stringify(expected)) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(
			`FAIL ${name}\n  forventet ${JSON.stringify(expected)}\n  fikk      ${JSON.stringify(actual)}`
		);
	}
}

const text = (value: string, marks?: TiptapNode["marks"]): TiptapNode => ({
	type: "text",
	text: value,
	...(marks ? { marks } : {}),
});

const doc = (...content: TiptapNode[]): TiptapNode => ({
	type: "doc",
	content,
});

const para = (...content: TiptapNode[]): TiptapNode => ({
	type: "paragraph",
	content,
});

check("tomt dokument", tiptapJsonToMarkdown(doc()), "");
check("tomt dokument (null)", tiptapJsonToMarkdown(null), "");

check(
	"avsnitt",
	tiptapJsonToMarkdown(doc(para(text("Hei på deg")))),
	"Hei på deg"
);

check(
	"to avsnitt skilles med blank linje",
	tiptapJsonToMarkdown(doc(para(text("En")), para(text("To")))),
	"En\n\nTo"
);

check(
	"overskrift nivå 2",
	tiptapJsonToMarkdown(
		doc({ type: "heading", attrs: { level: 2 }, content: [text("Tittel")] })
	),
	"## Tittel"
);

check(
	"overskrift klippes til maks nivå 6",
	tiptapJsonToMarkdown(
		doc({ type: "heading", attrs: { level: 9 }, content: [text("Dyp")] })
	),
	"###### Dyp"
);

check(
	"fet og kursiv",
	tiptapJsonToMarkdown(
		doc(
			para(
				text("fet", [{ type: "bold" }]),
				text(" og "),
				text("kursiv", [{ type: "italic" }])
			)
		)
	),
	"**fet** og _kursiv_"
);

check(
	"lenke",
	tiptapJsonToMarkdown(
		doc(
			para(
				text("Ta kontakt", [
					{ type: "link", attrs: { href: "https://visdeg.no/kontakt" } },
				])
			)
		)
	),
	"[Ta kontakt](https://visdeg.no/kontakt)"
);

check(
	"lenke med fet tekst",
	tiptapJsonToMarkdown(
		doc(
			para(
				text("Her", [
					{ type: "bold" },
					{ type: "link", attrs: { href: "https://eksempel.no" } },
				])
			)
		)
	),
	"[**Her**](https://eksempel.no)"
);

check(
	"inline kode",
	tiptapJsonToMarkdown(doc(para(text("npm run build", [{ type: "code" }])))),
	"`npm run build`"
);

check(
	"gjennomstreket",
	tiptapJsonToMarkdown(doc(para(text("utgått", [{ type: "strike" }])))),
	"~~utgått~~"
);

const bullet: TiptapNode = {
	type: "bulletList",
	content: [
		{ type: "listItem", content: [para(text("Eple"))] },
		{ type: "listItem", content: [para(text("Pære"))] },
	],
};
check("punktliste", tiptapJsonToMarkdown(doc(bullet)), "- Eple\n- Pære");

check(
	"nummerert liste",
	tiptapJsonToMarkdown(
		doc({
			type: "orderedList",
			attrs: { start: 1 },
			content: [
				{ type: "listItem", content: [para(text("En"))] },
				{ type: "listItem", content: [para(text("To"))] },
			],
		})
	),
	"1. En\n2. To"
);

check(
	"nummerert liste med start",
	tiptapJsonToMarkdown(
		doc({
			type: "orderedList",
			attrs: { start: 3 },
			content: [{ type: "listItem", content: [para(text("Tre"))] }],
		})
	),
	"3. Tre"
);

check(
	"nested liste",
	tiptapJsonToMarkdown(
		doc({
			type: "bulletList",
			content: [
				{
					type: "listItem",
					content: [
						para(text("Hoved")),
						{
							type: "bulletList",
							content: [{ type: "listItem", content: [para(text("Under"))] }],
						},
					],
				},
			],
		})
	),
	"- Hoved\n  - Under"
);

check(
	"sitat",
	tiptapJsonToMarkdown(
		doc({ type: "blockquote", content: [para(text("Det ekte er best."))] })
	),
	"> Det ekte er best."
);

check(
	"kodeblokk",
	tiptapJsonToMarkdown(
		doc({
			type: "codeBlock",
			attrs: { language: "ts" },
			content: [text("const a = 1")],
		})
	),
	"```ts\nconst a = 1\n```"
);

check(
	"horisontal linje",
	tiptapJsonToMarkdown(doc({ type: "horizontalRule" })),
	"---"
);

check(
	"bilde",
	tiptapJsonToMarkdown(
		doc({
			type: "image",
			attrs: { src: "https://visdeg.no/a.jpg", alt: "Et bilde" },
		})
	),
	"![Et bilde](https://visdeg.no/a.jpg)"
);

check(
	"linjeskift i avsnitt",
	tiptapJsonToMarkdown(
		doc(para(text("En"), { type: "hardBreak" }, text("To")))
	),
	"En  \nTo"
);

check(
	"linje som starter med bindestrek escapes",
	tiptapJsonToMarkdown(doc(para(text("- ikke en liste")))),
	"\\- ikke en liste"
);

check(
	"linje som starter med firkant escapes",
	tiptapJsonToMarkdown(doc(para(text("# ikke en overskrift")))),
	"\\# ikke en overskrift"
);

check(
	"backslash escapes",
	tiptapJsonToMarkdown(doc(para(text("C:\\temp")))),
	"C:\\\\temp"
);

check(
	"ukjent blokk tar med innholdet",
	tiptapJsonToMarkdown(
		doc({ type: "ukjent", content: [para(text("Behold"))] })
	),
	"Behold"
);

check(
	"bilde uten src gir tomt",
	tiptapJsonToMarkdown(doc({ type: "image", attrs: { alt: "x" } })),
	""
);

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
