import { Link } from "@tanstack/react-router";
import { Badge } from "@visDeg/ui/components/badge";
import { buttonClass } from "@visDeg/ui/components/button";
import { ArrowRight } from "lucide-react";
import founders from "@/assets/founders.jpg";
import { Leaf } from "../brand/leaf";
import { Wave } from "../brand/wave";

export function HeroSection() {
	return (
		<section className="relative overflow-hidden bg-mesh">
			<Wave className="absolute inset-x-0 bottom-0 h-20 w-full animate-wave opacity-40" />
			<div className="relative z-10 mx-auto grid max-w-6xl items-center gap-12 px-5 pt-20 pb-28 md:grid-cols-2 md:pt-28 md:pb-36">
				<div className="animate-rise">
					<Badge
						className="mb-6 border-primary/40 text-primary"
						variant="outline"
					>
						Din markedsføringsmakker i Sandefjord
					</Badge>
					<h1 className="font-bold text-[2.125rem] text-heading leading-[1.1] md:text-[3.25rem]">
						Du trenger ikke gjøre alt{" "}
						<span className="text-primary">alene.</span>
					</h1>
					<p className="mt-6 max-w-lg text-lg text-muted-foreground">
						Med oss som markedsføringsmakker får du mer tid til det du brenner
						for. Vi hjelper gründere og små bedrifter med markedsføring som
						passer deg – digitalt og fysisk i Sandefjord.
					</p>
					<p className="mt-4 font-heading font-semibold text-lg text-primary">
						Vær deg – vis deg.
					</p>
					<div className="mt-8 flex flex-wrap gap-3">
						<a
							className={buttonClass({ variant: "plum", size: "lg" })}
							href="#hjelp"
						>
							Finn din vei <ArrowRight aria-hidden="true" />
						</a>
						<Link
							className={buttonClass({ variant: "ghostline", size: "lg" })}
							to="/kontakt"
						>
							Kontakt oss
						</Link>
					</div>
					<p className="mt-6 font-semibold text-muted-foreground text-sm tracking-wide">
						Hjelp · Læring · Fellesskap
					</p>
				</div>
				<div className="relative animate-rise-delay">
					<div className="absolute -inset-4 rounded-3xl bg-gradient-brand opacity-25 blur-2xl" />
					<Leaf className="absolute -top-7 -left-6 z-10 h-14 w-14 -rotate-12 animate-leaf text-secondary" />
					<Leaf className="absolute -right-4 -bottom-5 z-10 h-9 w-9 rotate-[135deg] animate-leaf text-accent [animation-delay:1.2s]" />
					<img
						alt="Anja og Marit, grunnleggerne av VisDEG"
						className="relative rounded-3xl border border-border object-cover"
						height={1008}
						src={founders}
						width={1200}
					/>
				</div>
			</div>
		</section>
	);
}
