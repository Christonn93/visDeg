import { Button } from "@visDeg/ui/components/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { CheckIcon, CopyIcon } from "lucide-react";
import type { ComponentProps } from "react";
import { useEffect, useState } from "react";

const TRAILING_NEWLINE = /\n$/;

const codeBlockVariants = cva(
	"group/code-block relative flex w-full min-w-0 flex-col overflow-hidden rounded-2xl text-sm has-[>[data-slot=code-block-content]:focus-visible]:ring-3 has-[>[data-slot=code-block-content]:focus-visible]:ring-ring/30 data-[size=sm]:rounded-xl data-[size=sm]:text-xs",
	{
		variants: {
			variant: {
				default:
					"bg-muted text-foreground ring-1 ring-foreground/5 dark:ring-foreground/10",
				destructive:
					"bg-destructive/5 text-destructive ring-1 ring-destructive/15 dark:bg-destructive/10 dark:ring-destructive/20",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	}
);

function CodeBlock({
	className,
	variant = "default",
	size = "default",
	...props
}: ComponentProps<"div"> &
	VariantProps<typeof codeBlockVariants> & { size?: "default" | "sm" }) {
	return (
		<div
			className={cn(codeBlockVariants({ variant }), className)}
			data-size={size}
			data-slot="code-block"
			data-variant={variant}
			{...props}
		/>
	);
}

function CodeBlockHeader({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex min-w-0 shrink-0 items-center gap-2 px-4 pt-4 text-muted-foreground *:has-[>[data-slot=code-block-title]]:min-w-0 group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:pt-3 group-data-[variant=destructive]/code-block:text-destructive",
				className
			)}
			data-slot="code-block-header"
			{...props}
		/>
	);
}

function CodeBlockTitle({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"min-w-0 truncate font-medium font-sans text-foreground text-sm group-data-[size=sm]/code-block:text-xs group-data-[variant=destructive]/code-block:text-destructive [&_svg:not([class*='size-'])]:size-4 group-data-[size=sm]/code-block:[&_svg:not([class*='size-'])]:size-3.5 [&_svg]:pointer-events-none [&_svg]:inline-block [&_svg]:align-middle *:[svg]:me-1.5",
				className
			)}
			data-slot="code-block-title"
			{...props}
		/>
	);
}

function CodeBlockActions({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"-my-1 ms-auto -me-1.5 flex shrink-0 items-center gap-1 *:data-[slot=button]:hover:bg-foreground/5 dark:*:data-[slot=button]:hover:bg-foreground/10 [[data-slot=code-block]>&]:absolute [[data-slot=code-block]>&]:end-3 [[data-slot=code-block]>&]:top-3 [[data-slot=code-block]>&]:z-10 [[data-slot=code-block]>&]:m-0 [[data-slot=code-block]>&]:opacity-0 [[data-slot=code-block]>&]:pointer-coarse:opacity-100 [[data-slot=code-block]>&]:transition-opacity [[data-slot=code-block]>&]:group-focus-within/code-block:opacity-100 [[data-slot=code-block]>&]:group-hover/code-block:opacity-100 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:end-2 group-data-[size=sm]/code-block:[[data-slot=code-block]>&]:top-2 [[data-slot=code-block]>&]:*:[button]:bg-background [[data-slot=code-block]>&]:*:[button]:ring-1 [[data-slot=code-block]>&]:*:[button]:ring-foreground/10",
				className
			)}
			data-slot="code-block-actions"
			{...props}
		/>
	);
}

function CodeBlockCopyButton({
	value,
	variant = "ghost",
	size = "icon-xs",
	className,
	onClick,
	...props
}: ComponentProps<typeof Button> & { value: string }) {
	const [copied, setCopied] = useState(false);

	useEffect(() => {
		if (!copied) {
			return;
		}

		const timeout = setTimeout(() => setCopied(false), 2000);
		return () => clearTimeout(timeout);
	}, [copied]);

	return (
		<>
			<Button
				aria-label={copied ? "Copied" : "Copy"}
				className={cn(
					"hover:bg-foreground/5 dark:hover:bg-foreground/10",
					className
				)}
				data-copied={copied || undefined}
				data-slot="code-block-copy-button"
				onClick={(event) => {
					onClick?.(event);
					navigator.clipboard
						.writeText(value)
						.then(() => setCopied(true))
						.catch(() => setCopied(false));
				}}
				size={size}
				variant={variant}
				{...props}
			>
				{copied ? <CheckIcon /> : <CopyIcon />}
			</Button>
			<span aria-live="polite" className="sr-only">
				{copied ? "Copied" : ""}
			</span>
		</>
	);
}

function CodeBlockContent({
	className,
	children,
	style,
	wrap = false,
	lineNumbers = false,
	startLine = 1,
	...props
}: ComponentProps<"pre"> & {
	wrap?: boolean;
	lineNumbers?: boolean;
	startLine?: number;
}) {
	return (
		<pre
			className={cn(
				"scroll-fade-x scrollbar-thin data-wrap:scroll-fade-y data-wrap:wrap-break-word min-h-0 min-w-0 overflow-auto px-4 py-4 text-start font-mono leading-relaxed outline-none group-has-data-[slot=code-block-header]/code-block:pt-2 group-has-data-[slot=code-block-footer]/code-block:pb-2 data-wrap:whitespace-pre-wrap group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:py-3 group-data-[size=sm]/code-block:group-has-data-[slot=code-block-header]/code-block:pt-1.5",
				className
			)}
			data-numbered={lineNumbers || undefined}
			data-slot="code-block-content"
			data-wrap={wrap || undefined}
			dir="ltr"
			style={{ counterReset: `line ${startLine - 1}`, ...style }}
			{...props}
		>
			<code
				className="grid min-h-lh in-data-wrap:min-w-0 min-w-max in-data-numbered:grid-cols-[auto_1fr] content-start"
				data-slot="code-block-code"
			>
				{lineNumbers && typeof children === "string"
					? children
							.replace(TRAILING_NEWLINE, "")
							.split("\n")
							.map((line, index) => {
								// Linjenummeret er den stabile identiteten her; to like
								// kodelinjer er helt normalt.
								const lineKey = `line-${index}`;
								return <CodeBlockLine key={lineKey}>{line}</CodeBlockLine>;
							})
					: (children ?? null)}
			</code>
		</pre>
	);
}

const codeBlockLineVariants = cva(
	"relative in-data-numbered:col-span-2 -mx-4 block in-data-numbered:grid min-h-lh in-data-numbered:grid-cols-subgrid in-data-numbered:gap-x-3 px-4 in-data-numbered:[counter-increment:line] before:min-w-6 in-data-numbered:before:select-none before:text-end before:text-muted-foreground in-data-numbered:before:content-[counter(line)] after:absolute after:start-1 after:top-0 after:select-none after:text-muted-foreground group-data-[size=sm]/code-block:-mx-3 group-data-[size=sm]/code-block:px-3 in-data-numbered:supports-[content:counter(line)_/_'']:before:content-[counter(line)_/_'']",
	{
		variants: {
			variant: {
				default: "",
				added: "bg-foreground/5 after:content-['+']",
				removed: "bg-destructive/10 after:text-destructive after:content-['−']",
				highlighted: "bg-foreground/5",
			},
		},
		defaultVariants: {
			variant: "default",
		},
	}
);

function CodeBlockLine({
	className,
	variant = "default",
	children,
	...props
}: ComponentProps<"span"> & VariantProps<typeof codeBlockLineVariants>) {
	// An empty line holds a newline so copying a selection keeps blank lines.
	const empty =
		children === undefined ||
		children === null ||
		children === "" ||
		(Array.isArray(children) && children.length === 0);

	return (
		<span
			className={cn(codeBlockLineVariants({ variant }), className)}
			data-slot="code-block-line"
			data-variant={variant}
			{...props}
		>
			<span className="min-w-0" data-slot="code-block-line-content">
				{empty ? "\n" : (children ?? null)}
			</span>
		</span>
	);
}

function CodeBlockFooter({ className, ...props }: ComponentProps<"div">) {
	return (
		<div
			className={cn(
				"flex min-w-0 shrink-0 items-center gap-2 px-4 pb-4 text-muted-foreground group-data-[size=sm]/code-block:px-3 group-data-[size=sm]/code-block:pb-3",
				className
			)}
			data-slot="code-block-footer"
			{...props}
		/>
	);
}

export {
	CodeBlock,
	CodeBlockActions,
	CodeBlockContent,
	CodeBlockCopyButton,
	CodeBlockFooter,
	CodeBlockHeader,
	CodeBlockLine,
	CodeBlockTitle,
};
