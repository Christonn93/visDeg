import { Markdown } from "@tanstack/markdown/react";

const components = {
	h2: (props: React.ComponentProps<"h2">) => (
		<h2
			className="mt-12 mb-4 font-bold font-display text-2xl text-heading"
			{...props}
		/>
	),
	h3: (props: React.ComponentProps<"h3">) => (
		<h3
			className="mt-8 mb-3 font-bold font-display text-heading text-xl"
			{...props}
		/>
	),
	p: (props: React.ComponentProps<"p">) => (
		<p className="mb-5 text-muted-foreground leading-relaxed" {...props} />
	),
	a: (props: React.ComponentProps<"a">) => (
		<a
			className="font-semibold text-primary underline underline-offset-2"
			{...props}
		/>
	),
	ul: (props: React.ComponentProps<"ul">) => (
		<ul
			className="mb-5 ml-5 list-disc space-y-2 text-muted-foreground"
			{...props}
		/>
	),
	ol: (props: React.ComponentProps<"ol">) => (
		<ol
			className="mb-5 ml-5 list-decimal space-y-2 text-muted-foreground"
			{...props}
		/>
	),
	li: (props: React.ComponentProps<"li">) => <li className="pl-1" {...props} />,
	blockquote: (props: React.ComponentProps<"blockquote">) => (
		<blockquote
			className="my-6 border-secondary border-l-4 bg-muted/40 py-3 pr-4 pl-5 text-foreground italic"
			{...props}
		/>
	),
	strong: (props: React.ComponentProps<"strong">) => (
		<strong className="font-semibold text-foreground" {...props} />
	),
	code: (props: React.ComponentProps<"code">) => (
		<code
			className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground text-sm"
			{...props}
		/>
	),
	img: (props: React.ComponentProps<"img">) => (
		<img
			alt={props.alt ?? ""}
			className="my-8 h-auto w-full rounded-2xl border border-border"
			height={800}
			loading="lazy"
			width={1200}
			{...props}
		/>
	),
	hr: (props: React.ComponentProps<"hr">) => (
		<hr className="my-10 border-border" {...props} />
	),
};

/**
 * Rendrer markdown trygt (ingen rå HTML, ingen `dangerouslySetInnerHTML`).
 * Innholdet er skrevet av redaktører i admin.
 */
export function ArticleBody({ markdown }: { markdown: string }) {
	return (
		<div className="text-base">
			<Markdown components={components}>{markdown}</Markdown>
		</div>
	);
}
