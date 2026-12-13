CREATE TABLE `square_homes` (
	`id` text PRIMARY KEY NOT NULL,
	`owner` text NOT NULL,
	`nick` text NOT NULL,
	`species` text NOT NULL,
	`wear` text NOT NULL,
	`house` integer NOT NULL,
	`tint` integer NOT NULL,
	`yard` integer NOT NULL,
	`world` integer NOT NULL,
	`zone` integer NOT NULL,
	`x` integer NOT NULL,
	`y` integer NOT NULL,
	`seen` integer NOT NULL,
	`created` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `square_homes_owner_unique` ON `square_homes` (`owner`);