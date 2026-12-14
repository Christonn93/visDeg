"use client";

import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@visDeg/ui/components/popover";
import { MapPin, Navigation } from "lucide-react";
import { Overlay, Map as PigeonMap } from "pigeon-maps";
import { BUSINESS } from "@/lib/structured-data";

const COORDS: [number, number] = [59.1315, 10.2235];

const fullAddress = `${BUSINESS.streetAddress}, ${BUSINESS.postalCode} ${BUSINESS.city}`;
const googleMapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
	fullAddress
)}`;

export function ContactMapSection() {
	return (
		<section className="scroll-mt-24 p-6 md:p-8" id="kart">
			<div className="mb-4">
				<h2 className="font-bold text-2xl text-heading tracking-tight md:text-3xl">
					Finn oss
				</h2>
				<p className="mt-1 text-muted-foreground">{fullAddress}</p>
			</div>

			<div className="relative h-[280px] w-full overflow-hidden rounded-2xl border border-border bg-muted md:h-[360px]">
				<PigeonMap
					attribution={false}
					defaultCenter={COORDS}
					defaultZoom={15}
					metaWheelZoom={false}
				>
					<Overlay anchor={COORDS} offset={[0, -28]}>
						<Popover>
							<PopoverTrigger>
								<button
									aria-label="Vis adresse"
									className="group flex flex-col items-center focus:outline-none"
									type="button"
								>
									<div className="relative">
										<MapPin className="h-9 w-9 fill-primary text-primary-foreground drop-shadow-md transition-transform group-hover:-translate-y-0.5 group-hover:scale-110" />
										<span className="absolute inset-0 -z-10 animate-ping rounded-full bg-primary/30" />
									</div>
								</button>
							</PopoverTrigger>
							<PopoverContent align="center" className="w-72 p-0" side="top">
								<div className="space-y-3 p-4">
									<div>
										<p className="font-medium text-muted-foreground text-xs uppercase tracking-wider">
											Adresse
										</p>
										<p className="mt-1 font-semibold text-foreground">
											{BUSINESS.streetAddress}
										</p>
										<p className="text-muted-foreground text-sm">
											{BUSINESS.postalCode} {BUSINESS.city}
										</p>
									</div>
									<a
										className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-3 py-2 font-medium text-primary-foreground text-sm transition-colors hover:bg-primary/90"
										href={googleMapsUrl}
										rel="noopener noreferrer"
										target="_blank"
									>
										<Navigation className="h-4 w-4" />
										Åpne i Google Maps
									</a>
								</div>
							</PopoverContent>
						</Popover>
					</Overlay>
				</PigeonMap>

				<div className="pointer-events-none absolute bottom-3 left-3 rounded-md bg-card/90 px-2 py-1 text-muted-foreground text-xs backdrop-blur-sm">
					Kart fra OpenStreetMap
				</div>
			</div>
		</section>
	);
}
