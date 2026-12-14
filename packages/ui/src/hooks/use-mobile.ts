"use client";

import { useEffect, useState } from "react";

const MOBILE_BREAKPOINT = 768;

/** Matcher Tailwinds `md`-bruddpunkt, så JS og CSS er enige om hva mobil er. */
export function useIsMobile(): boolean {
	const [isMobile, setIsMobile] = useState(false);

	useEffect(() => {
		const query = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
		const update = () => setIsMobile(query.matches);
		update();
		query.addEventListener("change", update);
		return () => query.removeEventListener("change", update);
	}, []);

	return isMobile;
}
