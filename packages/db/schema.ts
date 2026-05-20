import { InferSelectModel } from "drizzle-orm";
import { integer, real, sqliteTable, text, unique } from "drizzle-orm/sqlite-core";

export const dbSessions = sqliteTable("sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  createdAt: text("created_at").$defaultFn(() => new Date().toISOString()),
  description: text("description"),
  status: text("status").$type<"WIP" | "Finished">().notNull().default("WIP"),
});

export const dbTemplates = sqliteTable("templates", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name"),
  description: text("description"),
  is_locked: integer("is_locked", { mode: "boolean" }).default(false),
});

export const dbCategories = sqliteTable("categories", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  color: text("color"),
  isOptional: integer("is_optional", { mode: "boolean" }).default(false),
});

export const dbTemplates_categories = sqliteTable(
  "templates_categories",
  {
    categoryId: integer("category_id")
      .notNull()
      .references(() => dbCategories.id),
    templateId: integer("template_id")
      .notNull()
      .references(() => dbTemplates.id),
    isOptional: integer("is_optional", { mode: "boolean" }).default(false),
  },
  //   (table) => [primaryKey({ columns: [table.categoryId, table.templateId] })],
);

export const dbPlayers = sqliteTable("players", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  image: text("image"),
  color: text("color"),
});

export const dbScores = sqliteTable(
  "scores",
  {
    id: integer("id").primaryKey({ autoIncrement: true }),
    sessionId: integer("session_id")
      .notNull()
      .references(() => dbSessions.id),
    playerId: integer("player_id")
      .notNull()
      .references(() => dbPlayers.id),
    categoryId: integer("category_id")
      .notNull()
      .references(() => dbCategories.id),
    value: real("value"),
  },
  (t) => ({
    unq: unique().on(t.sessionId, t.playerId, t.categoryId),
  }),
);

// export const relations = defineRelations({ categories, templates, templates_categories},
//     (r) => ({
//         categories: {
//             templates:  WIP

export namespace Row {
  export type Session = InferSelectModel<typeof dbSessions>;
  export type Player = InferSelectModel<typeof dbPlayers>;
  export type Category = InferSelectModel<typeof dbCategories>;
  export type Template = InferSelectModel<typeof dbTemplates>;
  export type Score = InferSelectModel<typeof dbScores>;
}
