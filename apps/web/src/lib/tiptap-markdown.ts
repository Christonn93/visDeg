/**
 * Tiptap JSON → markdown.
 *
 * Vi lagrer markdown, ikke HTML: det er trygt å rendre (ingen
 * `dangerouslySetInnerHTML`), det er lesbart i databasen, og det kan ikke
 * smugles skript inn i. Redaktøren er rik, lagringsformatet er enkelt.
 *
 * Støtter nodene og merkene som er slått på i editoren (StarterKit + lenke +
 * bilde). Ukjente noder hoppes over i stedet for å kaste, slik at et
 * limt-inn element ikke ødelegger lagringen.
 */

export interface TiptapMark {
	attrs?: Record<string, unknown> | null;
	type: string;
}

export interface TiptapNode {
	attrs?: Record<string, unknown> | null;
	content?: TiptapNode[];
	marks?: TiptapMark[];
	text?: string;
	type: string;
}

const LINE_START_BLOCK = /^(\s*)([#>+-]|\d+\.)(\s)/;
const TRAILING_NEWLINE = /\n$/;

function escapeText(value: string): string {
	return value.replaceAll("\\", "\\\\");
}

/** Markdown tolker visse tegn i starten av en linje som blokker. */
function escapeLineStart(line: string): string {
	return line.replace(LINE_START_BLOCK, "$1\\$2$3");
}

function applyMarks(text: string, marks: TiptapMark[] = []): string {
	let result = escapeText(text);

	// Rekkefølgen gir forutsatt output: kode ytterst, så lenke, så vekt/kursiv.
	const link = marks.find((mark) => mark.type === "link");
	const hasBold = marks.some((mark) => mark.type === "bold");
	const hasItalic = marks.some((mark) => mark.type === "italic");
	const hasStrike = marks.some((mark) => mark.type === "strike");
	const hasCode = marks.some((mark) => mark.type === "code");

	if (hasCode) {
		result = `\`${result}\``;
	}
	if (hasBold) {
		result = `**${result}**`;
	}
	if (hasItalic) {
		result = `_${result}_`;
	}
	if (hasStrike) {
		result = `~~${result}~~`;
	}

	if (link) {
		const href = typeof link.attrs?.href === "string" ? link.attrs.href : "";
		if (href) {
			result = `[${result}](${href})`;
		}
	}

	return result;
}

function inlineToMarkdown(nodes: TiptapNode[] = []): string {
	return nodes
		.map((node) => {
			if (node.type === "text") {
				return applyMarks(node.text ?? "", node.marks);
			}
			if (node.type === "hardBreak") {
				return "  \n";
			}
			if (node.type === "image") {
				const src = typeof node.attrs?.src === "string" ? node.attrs.src : "";
				const alt = typeof node.attrs?.alt === "string" ? node.attrs.alt : "";
				return src ? `![${alt}](${src})` : "";
			}
			if (node.content) {
				return inlineToMarkdown(node.content);
			}
			return "";
		})
		.join("");
}

function indentLines(value: string, spaces: number): string {
	const pad = " ".repeat(spaces);
	return value
		.split("\n")
		.map((line) => (line.trim().length > 0 ? `${pad}${line}` : line))
		.join("\n");
}

const BLOCK_RENDERERS: Record<string, (node: TiptapNode) => string> = {
	paragraph: (node) => {
		const text = inlineToMarkdown(node.content);
		return text.length > 0 ? escapeLineStart(text) : "";
	},
	heading: (node) => {
		const raw = node.attrs?.level;
		const level = typeof raw === "number" ? raw : 2;
		const clamped = Math.min(6, Math.max(1, level));
		return `${"#".repeat(clamped)} ${inlineToMarkdown(node.content)}`;
	},
	bulletList: (node) =>
		(node.content ?? []).map((item) => listItem(item, "- ")).join("\n"),
	orderedList: (node) => {
		const raw = node.attrs?.start;
		const start = typeof raw === "number" ? raw : 1;
		return (node.content ?? [])
			.map((item, index) => listItem(item, `${start + index}. `))
			.join("\n");
	},
	blockquote: (node) => {
		const inner = (node.content ?? [])
			.map((child) => blockToMarkdown(child))
			.filter((value) => value.length > 0)
			.join("\n\n");
		return inner
			.split("\n")
			.map((line) => (line.trim().length > 0 ? `> ${line}` : ">"))
			.join("\n");
	},
	codeBlock: (node) => {
		const language = node.attrs?.language;
		const label = typeof language === "string" ? language : "";
		const code = (node.content ?? []).map((child) => child.text ?? "").join("");
		return `\`\`\`${label}\n${code.replace(TRAILING_NEWLINE, "")}\n\`\`\``;
	},
	horizontalRule: () => "---",
	image: (node) => {
		const src = node.attrs?.src;
		const alt = node.attrs?.alt;
		const source = typeof src === "string" ? src : "";
		const text = typeof alt === "string" ? alt : "";
		return source ? `![${text}](${source})` : "";
	},
};

function blockToMarkdown(node: TiptapNode): string {
	const renderer = BLOCK_RENDERERS[node.type];
	if (renderer) {
		return renderer(node);
	}
	// Ukjent blokk: ta med teksten hvis den finnes, men ikke attrs.
	return node.content
		? node.content.map((child) => blockToMarkdown(child)).join("\n\n")
		: "";
}

function listItem(node: TiptapNode, marker: string): string {
	const blocks = (node.content ?? []).filter(
		(child) => child.type !== "paragraph" || (child.content?.length ?? 0) > 0
	);

	if (blocks.length === 0) {
		return marker.trimEnd();
	}

	const [first, ...rest] = blocks;
	if (!first) {
		return marker.trimEnd();
	}

	const firstText =
		first.type === "paragraph"
			? escapeLineStart(inlineToMarkdown(first.content))
			: blockToMarkdown(first);

	const lines = [`${marker}${firstText}`];

	for (const block of rest) {
		const rendered = blockToMarkdown(block);
		if (rendered.length === 0) {
			continue;
		}
		// Underlister hører til forrige punkt og må ligge innrykket.
		lines.push(
			block.type === "bulletList" || block.type === "orderedList"
				? indentLines(rendered, 2)
				: indentLines(rendered, 2)
		);
	}

	return lines.join("\n");
}

/** Markdown body for lagring. Tomt dokument gir tom streng. */
export function tiptapJsonToMarkdown(doc: TiptapNode | null): string {
	if (!doc?.content || doc.content.length === 0) {
		return "";
	}

	const blocks = doc.content
		.map((node) => blockToMarkdown(node))
		.filter((value) => value.trim().length > 0);

	return blocks
		.join("\n\n")
		.replace(/\n{3,}/g, "\n\n")
		.trim();
}
