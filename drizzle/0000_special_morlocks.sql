CREATE TABLE `square_notes` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`nick` text NOT NULL,
	`lane` text NOT NULL,
	`parent` text,
	`body` text NOT NULL,
	`photo` integer NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE INDEX `thread_lookup` ON `square_notes` (`parent`,`created`);--> statement-breakpoint
CREATE INDEX `note_time` ON `square_notes` (`created`);--> statement-breakpoint
CREATE TABLE `square_ranking` (
	`owner` text PRIMARY KEY NOT NULL,
	`nick` text NOT NULL,
	`minutes` integer NOT NULL,
	`updated` integer NOT NULL
);
