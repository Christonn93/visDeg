CREATE TABLE `event` (
	`id` text PRIMARY KEY,
	`slug` text NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`category` text DEFAULT 'annet' NOT NULL,
	`format` text DEFAULT 'fysisk' NOT NULL,
	`location_name` text,
	`location_address` text,
	`start_at` integer NOT NULL,
	`end_at` integer NOT NULL,
	`all_day` integer DEFAULT false NOT NULL,
	`timezone` text DEFAULT 'Europe/Oslo' NOT NULL,
	`price` text,
	`price_note` text,
	`registration_url` text,
	`capacity` integer,
	`status` text DEFAULT 'draft' NOT NULL,
	`series_id` text,
	`source` text DEFAULT 'local' NOT NULL,
	`external_id` text,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `event_slug_unique` ON `event` (`slug`);--> statement-breakpoint
CREATE INDEX `event_start_at_idx` ON `event` (`start_at`);--> statement-breakpoint
CREATE INDEX `event_status_idx` ON `event` (`status`);--> statement-breakpoint
CREATE INDEX `event_series_id_idx` ON `event` (`series_id`);