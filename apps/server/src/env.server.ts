import { env } from "cloudflare:workers";
import type { ServerEnv } from "@visDeg/infra/alchemy.run";

/**
 * Typet tilgang til Worker-miljøet. Castet er nødvendig fordi Cloudflare bare
 * gir oss `Env` som en løs record; typene kommer fra Alchemy-stacken.
 */
export const ENV = env as unknown as ServerEnv;
