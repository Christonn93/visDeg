import type { ReactNode } from "react";
import { Wave } from "./brand/wave";

export function PageHero({
	eyebrow,
	title,
	children,
}: {
	eyebrow?: string;
	title: ReactNode;
	children?: ReactNode;
}) {
	return (
		<section className="relative overflow-hidden bg-mesh">
			<Wave className="absolute inset-x-0 bottom-0 h-16 w-full opacity-30" />
			<div className="relative z-10 mx-auto max-w-4xl px-5 py-24 text-center md:py-32">
				{eyebrow ? (
					<p className="mb-4 font-medium text-primary text-sm uppercase tracking-[0.2em]">
						{eyebrow}
					</p>
				) : null}
				<h1 className="font-bold text-[2.125rem] text-heading leading-tight md:text-[3.25rem]">
					{title}
				</h1>
				{children ? (
					<div className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
						{children}
					</div>
				) : null}
			</div>
		</section>
	);
}
