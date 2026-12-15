import { COOKIE_REGISTRY, type CookieEntry } from "@/data/cookies";

const categoryStyles: Record<CookieEntry["category"], string> = {
	nødvendig: "bg-secondary/20 text-foreground",
	statistikk: "bg-muted text-foreground",
	markedsføring: "bg-accent text-foreground",
};

function CategoryBadge({ category }: { category: CookieEntry["category"] }) {
	return (
		<span
			className={`inline-block rounded-full px-2.5 py-1 font-semibold text-xs ${categoryStyles[category]}`}
		>
			{category}
		</span>
	);
}

/**
 * Oversikten over lagring. På mobil vises hver rad som et kort, slik at
 * innholdet kan leses uten å scrolle sidelengs i en tabell.
 */
export function CookieTable() {
	return (
		<>
			<ul className="space-y-3 md:hidden">
				{COOKIE_REGISTRY.map((entry) => (
					<li
						className="rounded-2xl border border-border bg-card p-5"
						key={entry.name}
					>
						<div className="flex items-start justify-between gap-3">
							<p className="break-all font-medium font-mono text-foreground text-sm">
								{entry.name}
							</p>
							<CategoryBadge category={entry.category} />
						</div>
						<dl className="mt-4 space-y-3 text-sm">
							<div>
								<dt className="font-semibold text-foreground text-xs uppercase tracking-[0.12em]">
									Leverandør
								</dt>
								<dd className="mt-1 text-muted-foreground">{entry.provider}</dd>
							</div>
							<div>
								<dt className="font-semibold text-foreground text-xs uppercase tracking-[0.12em]">
									Formål
								</dt>
								<dd className="mt-1 text-muted-foreground">{entry.purpose}</dd>
							</div>
							<div>
								<dt className="font-semibold text-foreground text-xs uppercase tracking-[0.12em]">
									Varighet
								</dt>
								<dd className="mt-1 text-muted-foreground">{entry.duration}</dd>
							</div>
						</dl>
					</li>
				))}
			</ul>

			<div className="hidden overflow-x-auto rounded-2xl border border-border bg-card md:block">
				<table className="w-full text-left text-sm">
					<caption className="sr-only">
						Informasjonskapsler og lokal lagring som brukes på visdeg.no
					</caption>
					<thead className="border-border border-b text-muted-foreground text-xs uppercase tracking-[0.12em]">
						<tr>
							<th className="px-4 py-3" scope="col">
								Navn
							</th>
							<th className="px-4 py-3" scope="col">
								Leverandør
							</th>
							<th className="px-4 py-3" scope="col">
								Formål
							</th>
							<th className="px-4 py-3" scope="col">
								Varighet
							</th>
							<th className="px-4 py-3" scope="col">
								Kategori
							</th>
						</tr>
					</thead>
					<tbody>
						{COOKIE_REGISTRY.map((entry) => (
							<tr
								className="border-border border-b align-top last:border-b-0"
								key={entry.name}
							>
								<td className="break-all px-4 py-4 font-mono text-foreground text-xs">
									{entry.name}
								</td>
								<td className="px-4 py-4 text-muted-foreground">
									{entry.provider}
								</td>
								<td className="max-w-md px-4 py-4 text-muted-foreground">
									{entry.purpose}
								</td>
								<td className="whitespace-nowrap px-4 py-4 text-muted-foreground">
									{entry.duration}
								</td>
								<td className="px-4 py-4">
									<CategoryBadge category={entry.category} />
								</td>
							</tr>
						))}
					</tbody>
				</table>
			</div>
		</>
	);
}
