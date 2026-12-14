import { createFileRoute, Link } from "@tanstack/react-router";
import {
	CalendarDays,
	CreditCard,
	ExternalLink,
	MessageSquareQuote,
	Newspaper,
} from "lucide-react";

import { SeedCard } from "@/components/admin/seed-card";
import { getAdminEmailsHint } from "@/lib/admin-hint";

export const Route = createFileRoute("/_auth/admin")({
	head: () => ({
		meta: [{ name: "robots", content: "noindex, nofollow" }],
	}),
	component: AdminPage,
});

function AdminPage() {
	const { session } = Route.useRouteContext();

	return (
		<div className="mx-auto max-w-4xl px-5 py-16">
			<p className="font-medium text-primary text-sm uppercase tracking-[0.16em]">
				Administrasjon
			</p>
			<h1 className="mt-2 font-bold font-display text-3xl text-heading">
				Hei, {session.data?.user.name ?? "du"}
			</h1>
			<p className="mt-2 text-muted-foreground">
				Innloggede flater er ikke indeksert og vises ikke i menyen.
			</p>

			<div className="mt-10 grid gap-5 sm:grid-cols-2">
				<Link
					className="group rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
					to="/admin/arrangementer"
				>
					<CalendarDays aria-hidden="true" className="h-8 w-8 text-primary" />
					<h2 className="mt-4 font-bold font-display text-heading text-lg">
						Arrangementer
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Opprett, publiser og avlys arrangementer. Det du publiserer her
						vises i kalenderen.
					</p>
				</Link>

				<Link
					className="group rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
					to="/admin/aktuelt"
				>
					<Newspaper aria-hidden="true" className="h-8 w-8 text-primary" />
					<h2 className="mt-4 font-bold font-display text-heading text-lg">
						Aktuelt
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Skriv og publiser innlegg til /aktuelt.
					</p>
				</Link>

				<Link
					className="group rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
					to="/admin/fortellinger"
				>
					<MessageSquareQuote
						aria-hidden="true"
						className="h-8 w-8 text-primary"
					/>
					<h2 className="mt-4 font-bold font-display text-heading text-lg">
						Kundehistorier
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Sitatene som vises på forsiden.
					</p>
				</Link>

				<Link
					className="group rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
					to="/admin/sosialt"
				>
					<ExternalLink aria-hidden="true" className="h-8 w-8 text-primary" />
					<h2 className="mt-4 font-bold font-display text-heading text-lg">
						Sosiale medier
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Legg inn Instagram- og Facebook-innlegg manuelt.
					</p>
				</Link>

				<Link
					className="group rounded-2xl border border-border bg-card p-7 transition-all hover:-translate-y-1 hover:border-primary/60 hover:shadow-glow-plum"
					to="/betaling"
				>
					<CreditCard aria-hidden="true" className="h-8 w-8 text-primary" />
					<h2 className="mt-4 font-bold font-display text-heading text-lg">
						Betaling
					</h2>
					<p className="mt-1 text-muted-foreground text-sm">
						Se abonnement og administrer betalingen din.
					</p>
				</Link>
			</div>

			<SeedCard />

			<div className="mt-10 rounded-2xl border border-border bg-muted/40 p-6 text-muted-foreground text-sm">
				<p>
					<span className="font-semibold text-foreground">Innlogget som:</span>{" "}
					{session.data?.user.email}
				</p>
				<p className="mt-3">{getAdminEmailsHint()}</p>
			</div>

			<p className="mt-8 text-sm">
				<a
					className="inline-flex items-center gap-2 font-semibold text-primary hover:underline"
					href="/"
				>
					Til nettsiden
					<ExternalLink aria-hidden="true" className="h-4 w-4" />
				</a>
			</p>
		</div>
	);
}
