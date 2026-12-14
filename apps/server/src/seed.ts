import { seedContent } from "@visDeg/api/content/seed";
import type { Hono } from "hono";
import { ENV } from "./env.server";
import type { AppEnv } from "./http/request-id";
import { getDb } from "./services";

/** Konstant-tid sammenligning, så tokenet ikke kan gjettes tegn for tegn. */
function sameToken(a: string, b: string): boolean {
	if (a.length === 0 || a.length !== b.length) {
		return false;
	}
	// Summerer absoluttforskjellen tegn for tegn. Summen avslutter aldri
	// tidlig, så tidsbruken er den samme uansett hvor mange tegn som stemmer –
	// en vanlig `!==` ville gjort tokenet gjettbart tegn for tegn.
	let difference = 0;
	for (let index = 0; index < a.length; index += 1) {
		difference += Math.abs(a.charCodeAt(index) - b.charCodeAt(index));
	}
	return difference === 0;
}

/**
 * Engangsjobb for å fylle en tom database med eksempelinnhold, uten å måtte
 * logge inn i admin. Beskyttet av SEED_TOKEN, og legger bare inn rader i
 * tabeller som er tomme.
 *
 *   curl -X POST https://<server>/api/admin/seed -H "x-seed-token: <token>"
 *
 * Fjern SEED_TOKEN fra miljøet når innholdet er på plass.
 */
export function registerSeedRoute(app: Hono<AppEnv>) {
	app.post("/api/admin/seed", async (c) => {
		const expected = (ENV.SEED_TOKEN ?? "").trim();
		if (expected.length === 0) {
			return c.json({ error: "SEED_TOKEN er ikke satt" }, 503);
		}

		const provided = c.req.header("x-seed-token") ?? "";
		if (!sameToken(expected, provided)) {
			return c.json({ error: "Ugyldig token" }, 401);
		}

		const created = await seedContent(getDb());
		return c.json({ ok: true, created });
	});
}
