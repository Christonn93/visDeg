import { Link } from "@tanstack/react-router";

import type { Crumb } from "@/lib/structured-data";

interface BreadcrumbsProps {
	items: readonly Crumb[];
	/** Lys variant for mørke seksjoner. */
	tone?: "light" | "dark";
}

export function Breadcrumbs({ items, tone = "light" }: BreadcrumbsProps) {
	if (items.length < 2) {
		return null;
	}

	return (
		<nav aria-label="Brødsmuler" className="mx-auto w-full max-w-6xl px-5 pt-6">
			<ol className="flex flex-wrap items-center gap-2 text-sm">
				{items.map((item, index) => {
					const isLast = index === items.length - 1;
					return (
						<li className="flex items-center gap-2" key={item.path}>
							{isLast ? (
								<span
									aria-current="page"
									className={
										tone === "dark"
											? "font-medium text-white"
											: "font-medium text-foreground"
									}
								>
									{item.name}
								</span>
							) : (
								<Link
									className={
										tone === "dark"
											? "text-white/80 underline-offset-4 hover:text-white hover:underline"
											: "text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
									}
									to={item.path}
								>
									{item.name}
								</Link>
							)}
							{!isLast && (
								<span
									aria-hidden="true"
									className={tone === "dark" ? "text-white/50" : "text-border"}
								>
									/
								</span>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}
