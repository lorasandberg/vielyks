CREATE TABLE `categories` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`color` text,
	`optional` integer DEFAULT false
);
--> statement-breakpoint
CREATE TABLE `players` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`image` text,
	`color` text
);
--> statement-breakpoint
CREATE TABLE `scores` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`sessionId` integer NOT NULL,
	`playerId` integer NOT NULL,
	`categoryId` integer NOT NULL,
	`value` real,
	CONSTRAINT `fk_scores_sessionId_sessions_id_fk` FOREIGN KEY (`sessionId`) REFERENCES `sessions`(`id`),
	CONSTRAINT `fk_scores_playerId_players_id_fk` FOREIGN KEY (`playerId`) REFERENCES `players`(`id`),
	CONSTRAINT `fk_scores_categoryId_categories_id_fk` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`),
	CONSTRAINT `scores_sessionId_playerId_categoryId_unique` UNIQUE(`sessionId`,`playerId`,`categoryId`)
);
--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text NOT NULL,
	`createdAt` text,
	`description` text,
	`status` text DEFAULT 'WIP' NOT NULL
);
--> statement-breakpoint
CREATE TABLE `templates` (
	`id` integer PRIMARY KEY AUTOINCREMENT,
	`name` text,
	`description` text,
	`is_locked` integer DEFAULT false
);
--> statement-breakpoint
CREATE TABLE `templates_categories` (
	`categoryId` integer NOT NULL,
	`templateId` integer NOT NULL,
	`isOptional` integer DEFAULT false,
	CONSTRAINT `fk_templates_categories_categoryId_categories_id_fk` FOREIGN KEY (`categoryId`) REFERENCES `categories`(`id`),
	CONSTRAINT `fk_templates_categories_templateId_templates_id_fk` FOREIGN KEY (`templateId`) REFERENCES `templates`(`id`)
);
