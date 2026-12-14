import type { Session } from "@visDeg/auth";
import type { Database } from "@visDeg/db";

import type { CalendarConfig } from "./calendar/source";
import type { MailRuntime } from "./contact/types";

export interface Context {
	/** Ut fra EVENTS_SOURCE og Google-legitimasjon. */
	calendar: CalendarConfig;
	/** Fra CF-Connecting-IP, brukt til å begrense skjemaspam. */
	clientIp: string;
	db: Database;
	/** Satt av serveren ut fra ADMIN_EMAILS. */
	isAdmin: boolean;
	/** null når RESEND_API_KEY mangler. */
	mail: MailRuntime | null;
	session: Session | null;
}
