import { BREADCRUMBS } from "@/lib/breadcrumbs";
import { Breadcrumbs } from "../breadcrumbs";
import { PageHero } from "../page-hero";
import { ContactFormSection } from "../sections/contact-form.section";
import { ContactInfoSection } from "../sections/contact-info.section";
import { ContactMapSection } from "../sections/contact-map.section";

export function ContactPage() {
	return (
		<>
			<PageHero
				eyebrow="Kontakt"
				title={
					<>
						Vi vil gjerne høre fra <span className="text-primary">DEG</span>
					</>
				}
			>
				Noe du lurer på? Send oss en melding, så tar vi en prat.
			</PageHero>

			<div className="mx-auto w-full max-w-4xl px-5 py-10 md:py-16">
				<Breadcrumbs items={BREADCRUMBS.kontakt} />

				<div className="mt-8 space-y-10">
					<ContactInfoSection />

					{/* One single grouping card for Map + Form */}
					<div className="overflow-hidden rounded-3xl border border-border/60 bg-card shadow-xl backdrop-blur-sm">
						<ContactMapSection />
						<div className="h-px bg-border/60" />
						<ContactFormSection />
						<div className="mx-auto max-w-4xl px-5 pb-24">
							<p className="text-center text-muted-foreground text-sm">
								Er du kunde og vil dele en historie?{" "}
								<a
									className="font-semibold text-primary underline"
									href="/del-din-historie"
								>
									Send den inn her
								</a>
								.
							</p>
						</div>
					</div>
				</div>
			</div>
		</>
	);
}
