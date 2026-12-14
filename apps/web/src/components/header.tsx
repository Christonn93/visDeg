import { Link } from "@tanstack/react-router";
import { Button, buttonClass } from "@visDeg/ui/components/button";
import {
	Sheet,
	SheetContent,
	SheetTitle,
	SheetTrigger,
} from "@visDeg/ui/components/sheet";
import { ChevronRight, Menu } from "lucide-react";
import { useCallback, useState } from "react";
import { Logo } from "./logo";

const nav = [
	{ to: "/tjenester", label: "Tjenester" },
	{ to: "/metoden", label: "Metoden" },
	{ to: "/aktuelt", label: "Aktuelt" },
	{ to: "/events", label: "Aktiviteter" },
	{ to: "/", label: "Lokaler", hash: "lokaler" },
	{ to: "/om-oss", label: "Om oss" },
] as const;

const desktopActiveProps = {
	className: "text-sm text-primary font-semibold",
	"aria-current": "page" as const,
};

const mobileActiveProps = {
	className: "text-primary font-semibold bg-primary/5 [&>span]:text-primary",
	"aria-current": "page" as const,
};

export function Header() {
	const [open, setOpen] = useState(false);
	const close = useCallback(() => setOpen(false), []);

	return (
		<header className="sticky top-0 z-50 border-border/60 border-b bg-background/80 backdrop-blur-md">
			<div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5">
				<Logo />

				<nav
					aria-label="Hovedmeny"
					className="hidden items-center gap-6 md:flex lg:gap-8"
				>
					{nav.map((item) => (
						<Link
							activeProps={desktopActiveProps}
							className="text-muted-foreground text-sm transition-colors hover:text-foreground"
							hash={"hash" in item ? item.hash : undefined}
							key={item.label}
							to={item.to}
						>
							{item.label}
						</Link>
					))}
				</nav>

				<div className="flex items-center gap-2">
					<Link
						className={buttonClass({
							variant: "turquoise",
							className: "hidden sm:inline-flex",
						})}
						to="/kontakt"
					>
						Kontakt oss
					</Link>

					<Sheet onOpenChange={setOpen} open={open}>
						<SheetTrigger
							render={
								<Button
									aria-label="Åpne meny"
									className="md:hidden"
									size="icon"
									variant="ghost"
								/>
							}
						>
							<Menu aria-hidden="true" />
						</SheetTrigger>

						<SheetContent
							className="flex w-[85vw] max-w-sm flex-col gap-0 border-border border-l bg-background p-0 shadow-2xl"
							side="right"
						>
							<SheetTitle className="sr-only">Meny</SheetTitle>

							<div className="flex h-16 shrink-0 items-center border-border/60 border-b px-5">
								<Logo />
							</div>

							<nav
								aria-label="Mobilmeny"
								className="flex flex-1 flex-col overflow-y-auto px-3 py-4"
							>
								<ul className="flex flex-col gap-1">
									{nav.map((item) => (
										<li key={item.label}>
											<Link
												activeProps={mobileActiveProps}
												className="group flex items-center justify-between rounded-xl px-4 py-3.5 text-foreground transition-colors hover:bg-muted active:bg-muted"
												hash={"hash" in item ? item.hash : undefined}
												onClick={close}
												to={item.to}
											>
												<span className="font-display text-lg tracking-tight">
													{item.label}
												</span>
												<ChevronRight
													aria-hidden="true"
													className="size-5 text-muted-foreground transition-transform group-hover:translate-x-0.5"
												/>
											</Link>
										</li>
									))}
								</ul>
							</nav>

							<div className="shrink-0 border-border/60 border-t bg-muted/30 p-5 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
								<Link
									className={buttonClass({
										variant: "turquoise",
										className: "h-12 w-full justify-center text-base",
									})}
									onClick={close}
									to="/kontakt"
								>
									Kontakt oss
								</Link>
								<p className="mt-3 text-center text-muted-foreground text-xs">
									Din markedsføringsmakker i Sandefjord
								</p>
							</div>
						</SheetContent>
					</Sheet>
				</div>
			</div>
		</header>
	);
}
