import type { Context as ApiContext } from "@visDeg/api/context";
import type { Context as HonoContext } from "hono";

import {
	createAuth,
	getAdminEmails,
	getCalendarConfig,
	getClientIp,
	getDb,
	getMailRuntime,
} from "./services";

export interface CreateContextOptions {
	context: HonoContext;
}

export async function createContext({
	context,
}: CreateContextOptions): Promise<ApiContext> {
	const db = await getDb();
	const session = await (await createAuth(db)).api.getSession({
		headers: context.req.raw.headers,
	});

	const email = session?.user.email?.toLowerCase() ?? "";
	const isAdmin = email.length > 0 && getAdminEmails().includes(email);

	return {
		db,
		session,
		isAdmin,
		calendar: getCalendarConfig(),
		mail: getMailRuntime(),
		clientIp: getClientIp(context.req.raw),
	};
}

export type Context = Awaited<ReturnType<typeof createContext>>;
