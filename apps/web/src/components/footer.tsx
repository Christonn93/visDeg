import { Link } from "@tanstack/react-router";
import { Mail, MapPin, Phone } from "lucide-react";
import { siFacebook, siInstagram } from "simple-icons";

import { BUSINESS, SOCIAL_PROFILES } from "@/lib/structured-data";
import { Logo } from "./logo";

const socials = [
	{
		label: "Facebook",
		href: SOCIAL_PROFILES[0],
		path: siFacebook.path,
	},
	{
		label: "Instagram",
		href: SOCIAL_PROFILES[1],
		path: siInstagram.path,
	},
];

export function Footer() {
	const year = new Date().getFullYear();

	return (
		<footer className="surface-dark border-border border-t">
			<div className="mx-auto grid max-w-6xl gap-10 px-5 py-14 md:grid-cols-4">
				<div className="space-y-3 md:col-span-2">
					<Logo variant="dark" />
					<p className="max-w-xs text-muted-foreground text-sm">
						Din markedsføringsmakker
					</p>
					<p className="max-w-xs text-muted-foreground text-sm">
						Vær deg – vis deg.
					</p>
					<ul className="mt-4 space-y-2 text-sm">
						<li>
							<a
								className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary"
								href={`mailto:${BUSINESS.email}`}
							>
								<Mail aria-hidden="true" className="h-4 w-4" />
								{BUSINESS.email}
							</a>
						</li>
						<li>
							<a
								className="inline-flex items-center gap-2 text-muted-foreground hover:text-primary"
								href={`tel:${BUSINESS.phone}`}
							>
								<Phone aria-hidden="true" className="h-4 w-4" />
								{BUSINESS.phoneDisplay}
							</a>
						</li>
						<li className="flex items-start gap-2 text-muted-foreground">
							<MapPin aria-hidden="true" className="mt-0.5 h-4 w-4 shrink-0" />
							<span>
								{BUSINESS.streetAddress}, {BUSINESS.postalCode} {BUSINESS.city}
							</span>
						</li>
					</ul>
				</div>

				<nav aria-label="Bunntekst" className="flex flex-col gap-2 text-sm">
					<Link className="text-muted-foreground hover:text-primary" to="/">
						Hjem
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/tjenester"
					>
						Tjenester og priser
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/aktuelt"
					>
						Aktuelt
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/events"
					>
						Kalender
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/lokalene"
					>
						Lokaler
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/kontakt"
					>
						Kontakt
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/personvern"
					>
						Personvern
					</Link>
					<Link
						className="text-muted-foreground hover:text-primary"
						to="/cookies"
					>
						Cookies
					</Link>
				</nav>

				<div className="flex gap-3 md:justify-end">
					{socials.map((social) => (
						<a
							aria-label={`${BUSINESS.name} på ${social.label}`}
							className="grid h-10 w-10 place-items-center rounded-lg border border-border text-muted-foreground transition-colors hover:border-primary hover:text-primary"
							href={social.href}
							key={social.label}
							rel="noopener noreferrer"
							target="_blank"
						>
							<svg
								aria-hidden="true"
								className="h-4 w-4 fill-current"
								viewBox="0 0 24 24"
							>
								<path d={social.path} />
							</svg>
							<span className="sr-only">{social.label}</span>
						</a>
					))}
				</div>
			</div>

			<div className="border-border border-t">
				<div className="mx-auto flex max-w-6xl flex-col items-center gap-2 px-5 py-6 text-muted-foreground text-xs md:flex-row md:justify-between">
					<p>
						© {year} {BUSINESS.name}
					</p>
					<div className="flex flex-wrap items-center justify-center gap-4">
						<Link
							className="text-muted-foreground underline-offset-4 hover:text-primary hover:underline"
							hash="innstillinger"
							to="/cookies"
						>
							Endre samtykke
						</Link>
						<span aria-hidden="true">·</span>
						<p>
							Designet og laget av{" "}
							<span className="text-foreground">Christopher Tønnesland</span>
						</p>
					</div>
				</div>
			</div>
		</footer>
	);
}
