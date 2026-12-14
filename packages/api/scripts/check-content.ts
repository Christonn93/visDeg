/**
 * Sjekker eksempelinnhold og kundehistorie-flyten mot en lokal SQLite-fil.
 * Kjøres med `bun run check:content <sqlite-fil>`.
 *
 * Skriptet sletter radene det lager selv, og rører ikke annet innhold.
 */

import type { Database } from "@visDeg/db";
import {
	post as postTable,
	story as storyTable,
} from "@visDeg/db/schema/content";
import { inArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/libsql";
import { seedContent } from "../src/content/seed";

const [, , file] = process.argv;
if (!file) {
	console.error("Bruk: bun run check:content <sqlite-fil>");
	process.exit(2);
}
// Sletting av tabeller er bare greit mot den lokale dev-databasen.
if (!file.includes(".alchemy")) {
	console.error("Nekter å kjøre mot noe annet enn en lokal .alchemy-database");
	process.exit(2);
}

// Samme API som D1-driveren, men over en lokal fil.
const db = drizzle(`file:${file}`) as unknown as Database;

let failures = 0;
function check(name: string, actual: unknown, expected: unknown) {
	if (JSON.stringify(actual) === JSON.stringify(expected)) {
		console.log(`ok   ${name}`);
	} else {
		failures += 1;
		console.error(
			`FAIL ${name}\n  forventet ${JSON.stringify(expected)}\n  fikk      ${JSON.stringify(actual)}`
		);
	}
}

// Tøm tabellene skriptet eier, slik at seeding faktisk prøves.
await db.delete(postTable);
await db.delete(storyTable);

const first = await seedContent(db);
check("seeder innlegg", first.posts > 0, true);
check("seeder historier", first.stories > 0, true);

const second = await seedContent(db);
check("kjør to er idempotent (innlegg)", second.posts, 0);
check("kjør to er idempotent (historier)", second.stories, 0);

const posts = await db.select().from(postTable);
check(
	"innlegg har slug",
	posts.every((row) => typeof row.slug === "string" && row.slug.length > 0),
	true
);
check(
	"innlegg er publisert",
	posts.every((row) => row.status === "published"),
	true
);
check(
	"innlegg har publiseringsdato",
	posts.every((row) => row.publishedAt instanceof Date),
	true
);

const stories = await db.select().from(storyTable);
check(
	"historier er publisert",
	stories.every((row) => row.status === "published"),
	true
);
check(
	"historier har sitat",
	stories.every((row) => row.quote.length > 10),
	true
);

// Rydd opp: slett raden skriptet la inn, i to samlede spørringer.
const postIds = posts.map((row) => row.id);
const storyIds = stories.map((row) => row.id);
if (postIds.length > 0) {
	await db.delete(postTable).where(inArray(postTable.id, postIds));
}
if (storyIds.length > 0) {
	await db.delete(storyTable).where(inArray(storyTable.id, storyIds));
}

console.log(failures === 0 ? "\nALL CHECKS PASSED" : `\n${failures} FAILURES`);
process.exit(failures === 0 ? 0 : 1);
