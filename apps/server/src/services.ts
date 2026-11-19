import { createAuth as createConfiguredAuth } from "@visDeg/auth";
import { type Database, createDb } from "@visDeg/db";

import { ENV } from "./env.server";

export function getDb(): Database {
  return createDb(ENV);
}
export async function createAuth(database?: Database) {
  return createConfiguredAuth(ENV, database ?? (await getDb()));
}
