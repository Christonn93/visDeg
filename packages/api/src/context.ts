import type { Session } from "@visDeg/auth";
import type { Database } from "@visDeg/db";

export type Context = {
  session: Session | null;
  db: Database;
};
