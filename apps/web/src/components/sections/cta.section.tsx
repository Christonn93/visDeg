import { Link } from "@tanstack/react-router";
import { buttonClass } from "@visDeg/ui/components/button";
import { HeartSymbol } from "../brand/heart-symbol";

export function CtaSection() {
	return (
		<section className="mx-auto max-w-6xl px-5 pt-5 pb-5">
			<div className="relative overflow-hidden rounded-3xl border border-border bg-mesh p-10 text-center md:p-16">
				<HeartSymbol className="pointer-events-none absolute -right-8 -bottom-10 h-44 w-44 opacity-10" />
				<p className="text-primary">Din markedsføringsmakker</p>
				<h2 className="mt-2 font-bold text-3xl text-heading md:text-4xl">
					Du trenger ikke gjøre alt alene.
				</h2>
				<p className="mx-auto mt-4 max-w-xl text-muted-foreground">
					Med oss som markedsføringsmakker får du mer tid til det du brenner
					for. Ta en uforpliktende prat med oss.
				</p>
				<Link
					className={buttonClass({
						variant: "turquoise",
						size: "lg",
						className: "mt-8",
					})}
					to="/kontakt"
				>
					Ta en prat med oss
				</Link>
			</div>
		</section>
	);
}
