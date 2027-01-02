CREATE TABLE `extra_prayer_logs` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`day` text NOT NULL,
	`prayer` text NOT NULL,
	`logged_at` integer NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `extra_prayer_logs_day_prayer_unique` ON `extra_prayer_logs` (`day`,`prayer`);