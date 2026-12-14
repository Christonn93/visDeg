"use client";

import { renderHtml } from "@tanstack/markdown/html";
import Image from "@tiptap/extension-image";
import Placeholder from "@tiptap/extension-placeholder";
import { type Editor, EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
	Bold,
	Code,
	Heading2,
	Heading3,
	ImagePlus,
	Italic,
	Link2,
	List,
	ListOrdered,
	Loader2,
	Quote,
	Redo2,
	Strikethrough,
	Undo2,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { ENV } from "@/env.public";
import { type TiptapNode, tiptapJsonToMarkdown } from "@/lib/tiptap-markdown";

interface RichTextEditorProps {
	label?: string;
	/** Hvor mange piksler editoren minst skal være høy. */
	minHeight?: number;
	onChange: (markdown: string) => void;
	/** Markdown fra databasen. */
	value: string;
}

const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);
const TRAILING_SLASH = /\/$/;
const FILE_EXTENSION = /\.[^.]+$/;

function safeHref(raw: string): string | null {
	const trimmed = raw.trim();
	if (trimmed.length === 0) {
		return null;
	}
	try {
		const url = new URL(trimmed, "https://visdeg.no");
		if (!ALLOWED_PROTOCOLS.has(url.protocol)) {
			return null;
		}
		// Relative lenker beholdes som skrevet.
		return trimmed.startsWith("/") ? trimmed : url.toString();
	} catch {
		return null;
	}
}

async function uploadImage(file: File): Promise<string> {
	const body = new FormData();
	body.append("file", file);
	const response = await fetch(
		`${ENV.VITE_SERVER_URL.replace(TRAILING_SLASH, "")}/api/media`,
		{ method: "POST", body, credentials: "include" }
	);
	const payload = (await response.json()) as { url?: string; error?: string };
	if (!(response.ok && payload.url)) {
		throw new Error(payload.error ?? "Opplastingen feilet");
	}
	return payload.url;
}

interface ToolbarButtonProps {
	active?: boolean;
	children: React.ReactNode;
	disabled?: boolean;
	label: string;
	onRun: () => void;
}

function ToolbarButton({
	label,
	onRun,
	active = false,
	disabled = false,
	children,
}: ToolbarButtonProps) {
	return (
		<button
			aria-label={label}
			aria-pressed={active}
			className={`grid h-9 w-9 place-items-center rounded-md transition-colors hover:bg-accent hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-40 ${
				active ? "bg-accent text-primary" : "text-muted-foreground"
			}`}
			disabled={disabled}
			onClick={onRun}
			onMouseDown={(event) => {
				// Ikke mist markeringen i editoren når knappen trykkes.
				event.preventDefault();
			}}
			title={label}
			type="button"
		>
			{children}
		</button>
	);
}

function Toolbar({
	editor,
	uploading,
	onPickImage,
}: {
	editor: Editor;
	uploading: boolean;
	onPickImage: () => void;
}) {
	const [linkOpen, setLinkOpen] = useState(false);
	const [linkValue, setLinkValue] = useState("");

	function applyLink() {
		const href = safeHref(linkValue);
		if (!href) {
			toast.error("Lenken må starte med http, https eller /");
			return;
		}
		editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
		setLinkOpen(false);
		setLinkValue("");
	}

	return (
		<div className="border-border border-b">
			<div
				aria-label="Formatering"
				className="flex flex-wrap items-center gap-0.5 p-1.5"
				role="toolbar"
			>
				<ToolbarButton
					active={editor.isActive("bold")}
					label="Fet (Ctrl+B)"
					onRun={() => editor.chain().focus().toggleBold().run()}
				>
					<Bold aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("italic")}
					label="Kursiv (Ctrl+I)"
					onRun={() => editor.chain().focus().toggleItalic().run()}
				>
					<Italic aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("strike")}
					label="Gjennomstreket"
					onRun={() => editor.chain().focus().toggleStrike().run()}
				>
					<Strikethrough aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("code")}
					label="Kode"
					onRun={() => editor.chain().focus().toggleCode().run()}
				>
					<Code aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>

				<span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />

				<ToolbarButton
					active={editor.isActive("heading", { level: 2 })}
					label="Overskrift"
					onRun={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
				>
					<Heading2 aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("heading", { level: 3 })}
					label="Underoverskrift"
					onRun={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
				>
					<Heading3 aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("bulletList")}
					label="Punktliste"
					onRun={() => editor.chain().focus().toggleBulletList().run()}
				>
					<List aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("orderedList")}
					label="Nummerert liste"
					onRun={() => editor.chain().focus().toggleOrderedList().run()}
				>
					<ListOrdered aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					active={editor.isActive("blockquote")}
					label="Sitat"
					onRun={() => editor.chain().focus().toggleBlockquote().run()}
				>
					<Quote aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>

				<span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />

				<ToolbarButton
					active={editor.isActive("link")}
					label="Lenke"
					onRun={() => {
						const current = editor.getAttributes("link").href;
						setLinkValue(typeof current === "string" ? current : "");
						setLinkOpen((open) => !open);
					}}
				>
					<Link2 aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					disabled={uploading}
					label="Sett inn bilde"
					onRun={onPickImage}
				>
					{uploading ? (
						<Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
					) : (
						<ImagePlus aria-hidden="true" className="h-4 w-4" />
					)}
				</ToolbarButton>

				<span aria-hidden="true" className="mx-1 h-6 w-px bg-border" />

				<ToolbarButton
					disabled={!editor.can().undo()}
					label="Angre (Ctrl+Z)"
					onRun={() => editor.chain().focus().undo().run()}
				>
					<Undo2 aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
				<ToolbarButton
					disabled={!editor.can().redo()}
					label="Gjør om (Ctrl+Shift+Z)"
					onRun={() => editor.chain().focus().redo().run()}
				>
					<Redo2 aria-hidden="true" className="h-4 w-4" />
				</ToolbarButton>
			</div>

			{linkOpen ? (
				<div className="flex flex-wrap items-center gap-2 border-border border-t p-2">
					<input
						aria-label="Lenkeadresse"
						autoFocus
						className="min-w-0 flex-1 rounded-md border border-border bg-background px-3 py-1.5 text-sm"
						onChange={(event) => setLinkValue(event.target.value)}
						onKeyDown={(event) => {
							if (event.key === "Enter") {
								event.preventDefault();
								applyLink();
							}
							if (event.key === "Escape") {
								setLinkOpen(false);
							}
						}}
						placeholder="https://… eller /kontakt"
						value={linkValue}
					/>
					<button
						className="rounded-md bg-primary px-3 py-1.5 font-semibold text-primary-foreground text-sm"
						onClick={applyLink}
						type="button"
					>
						Sett lenke
					</button>
					{editor.isActive("link") && (
						<button
							className="rounded-md border border-border px-3 py-1.5 text-sm"
							onClick={() => {
								editor.chain().focus().unsetLink().run();
								setLinkOpen(false);
							}}
							type="button"
						>
							Fjern
						</button>
					)}
				</div>
			) : null}
		</div>
	);
}

/**
 * Rikteksteditor (Tiptap) som lagrer markdown. Redaktøren slipper å kunne
 * markdown, men innholdet forblir trygt å rendre på nettsiden.
 */
export function RichTextEditor({
	value,
	onChange,
	label = "Innhold",
	minHeight = 360,
}: RichTextEditorProps) {
	const fileInputRef = useRef<HTMLInputElement>(null);
	const [uploading, setUploading] = useState(false);
	// Siste markdown vi sendte ut, så vi ikke overskriver mens man skriver.
	const lastEmitted = useRef(value);

	const editor = useEditor({
		extensions: [
			// StarterKit i Tiptap v3 inneholder lenke og understreking selv.
			// Lenke konfigureres derfor her, og understreking slås av: markdown
			// kan ikke uttrykke det, så teksten ville mistet formateringen.
			StarterKit.configure({
				heading: { levels: [2, 3] },
				codeBlock: { HTMLAttributes: { class: "code-block" } },
				underline: false,
				link: {
					openOnClick: false,
					autolink: true,
					protocols: ["http", "https", "mailto"],
					HTMLAttributes: { rel: "noopener noreferrer" },
				},
			}),
			Image.configure({ inline: false, allowBase64: false }),
			Placeholder.configure({
				placeholder: "Skriv innholdet her …",
			}),
		],
		content: value ? renderHtml(value) : "",
		immediatelyRender: false,
		editorProps: {
			attributes: {
				class: "prose-editor focus:outline-none",
				style: `min-height:${minHeight}px`,
			},
		},
		onUpdate: ({ editor: instance }) => {
			const markdown = tiptapJsonToMarkdown(instance.getJSON() as TiptapNode);
			lastEmitted.current = markdown;
			onChange(markdown);
		},
	});

	// Last inn innhold som kommer utenfra (f.eks. når et innlegg hentes).
	useEffect(() => {
		if (!editor) {
			return;
		}
		if (value === lastEmitted.current) {
			return;
		}
		lastEmitted.current = value;
		editor.commands.setContent(value ? renderHtml(value) : "", {
			emitUpdate: false,
		});
	}, [editor, value]);

	const onPickImage = useCallback(() => {
		fileInputRef.current?.click();
	}, []);

	async function handleFile(file: File) {
		if (!editor) {
			return;
		}
		setUploading(true);
		try {
			const url = await uploadImage(file);
			editor
				.chain()
				.focus()
				.setImage({ src: url, alt: file.name.replace(FILE_EXTENSION, "") })
				.run();
			toast.success("Bildet er satt inn");
		} catch (error) {
			toast.error(
				error instanceof Error ? error.message : "Opplastingen feilet"
			);
		} finally {
			setUploading(false);
			if (fileInputRef.current) {
				fileInputRef.current.value = "";
			}
		}
	}

	return (
		<div>
			<div className="mb-2 flex items-baseline justify-between gap-2">
				<span className="font-medium text-foreground text-sm">{label}</span>
				<span className="text-muted-foreground text-xs">
					Lagres automatisk som markdown
				</span>
			</div>

			<div className="overflow-hidden rounded-xl border border-border bg-card">
				{editor && (
					<Toolbar
						editor={editor}
						onPickImage={onPickImage}
						uploading={uploading}
					/>
				)}
				<EditorContent editor={editor} />
			</div>

			<input
				accept="image/jpeg,image/png,image/webp,image/avif,image/gif,image/svg+xml"
				className="sr-only"
				onChange={(event) => {
					const file = event.target.files?.[0];
					if (file) {
						handleFile(file).catch(() => {
							toast.error("Opplastingen feilet");
						});
					}
				}}
				ref={fileInputRef}
				type="file"
			/>
		</div>
	);
}
