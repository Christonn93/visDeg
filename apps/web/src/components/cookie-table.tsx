import { COOKIE_REGISTRY, type CookieEntry } from "@/data/cookies";

const categoryStyles: Record<CookieEntry["category"], string> = {
	nødvendig: "bg-secondary/20 text-foreground",
	statistikk: "bg-muted text-foreground",
	markedsføring: "bg-accent text-foreground",
};

export function CookieTable() {
	return (
		<div className="overflow-x-auto rounded-2xl border border-border bg-card">
			<table className="w-full min-w-[46rem] text-left text-sm">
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
								<span
									className={`inline-block rounded-full px-2.5 py-1 font-semibold text-xs ${categoryStyles[entry.category]}`}
								>
									{entry.category}
								</span>
							</td>
						</tr>
					))}
				</tbody>
			</table>
		</div>
	);
}
