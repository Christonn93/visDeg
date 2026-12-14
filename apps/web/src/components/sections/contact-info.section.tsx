import { Mail, MapPin, Phone } from "lucide-react";
import { BUSINESS } from "@/lib/structured-data";

const items = [
	{
		icon: Mail,
		label: "E-post",
		value: BUSINESS.email,
		href: `mailto:${BUSINESS.email}`,
	},
	{
		icon: Phone,
		label: "Telefon",
		value: BUSINESS.phoneDisplay,
		href: `tel:${BUSINESS.phone}`,
	},
	{
		icon: MapPin,
		label: "Hvor",
		value: BUSINESS.streetAddress,
		subValue: `${BUSINESS.postalCode} ${BUSINESS.city}`,
		href: "#kart",
	},
] as const;

export function ContactInfoSection() {
	return (
		<section className="grid items-stretch gap-5 md:grid-cols-3">
			{items.map((item) => {
				const Wrapper = item.href ? "a" : "div";
				return (
					<Wrapper
						className="group flex h-full flex-col items-center justify-center rounded-2xl border border-border bg-card p-6 text-center transition-all hover:-translate-y-1 hover:border-primary/50 hover:bg-accent/10 hover:shadow-glow-plum"
						key={item.label}
						{...(item.href ? { href: item.href } : {})}
					>
						<div className="mb-4 grid h-12 w-12 place-items-center rounded-full bg-accent text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
							<item.icon aria-hidden="true" className="h-6 w-6" />
						</div>
						<p className="font-medium text-muted-foreground text-sm">
							{item.label}
						</p>
						<p className="mt-1 font-semibold text-foreground">{item.value}</p>
						{"subValue" in item ? (
							<p className="text-muted-foreground text-sm">{item.subValue}</p>
						) : null}
					</Wrapper>
				);
			})}
		</section>
	);
}
