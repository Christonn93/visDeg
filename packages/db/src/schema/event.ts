import {
	index,
	integer,
	sqliteTable,
	text,
	uniqueIndex,
} from "drizzle-orm/sqlite-core";

/**
 * Arrangementer. Eén rad per forekomst, også for gjentakende serier
 * (`seriesId` grupperer forekomstene). Det gjør at hver enkelt dato kan
 * endres, avlyses eller eksporteres til Google Calendar uten en RRULE-motor.
 */
export const event = sqliteTable(
	"event",
	{
		id: text("id").primaryKey(),
		slug: text("slug").notNull(),
		title: text("title").notNull(),
		description: text("description").notNull().default(""),
		/** Se EVENT_CATEGORIES i packages/api/src/calendar/constants.ts */
		category: text("category").notNull().default("annet"),
		/** fysisk | digitalt | hybrid */
		format: text("format").notNull().default("fysisk"),
		locationName: text("location_name"),
		locationAddress: text("location_address"),
		startAt: integer("start_at", { mode: "timestamp_ms" }).notNull(),
		endAt: integer("end_at", { mode: "timestamp_ms" }).notNull(),
		allDay: integer("all_day", { mode: "boolean" }).notNull().default(false),
		timezone: text("timezone").notNull().default("Europe/Oslo"),
		price: text("price"),
		priceNote: text("price_note"),
		registrationUrl: text("registration_url"),
		capacity: integer("capacity"),
		/** draft | published | cancelled */
		status: text("status").notNull().default("draft"),
		seriesId: text("series_id"),
		/** local | google */
		source: text("source").notNull().default("local"),
		/** Google Calendar event id, brukes ved senere toveissynk */
		externalId: text("external_id"),
		createdAt: integer("created_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.notNull(),
		updatedAt: integer("updated_at", { mode: "timestamp_ms" })
			.$defaultFn(() => new Date())
			.$onUpdate(() => new Date())
			.notNull(),
	},
	(table) => [
		uniqueIndex("event_slug_unique").on(table.slug),
		index("event_start_at_idx").on(table.startAt),
		index("event_status_idx").on(table.status),
		index("event_series_id_idx").on(table.seriesId),
	]
);

export type EventRow = typeof event.$inferSelect;
export type NewEventRow = typeof event.$inferInsert;
