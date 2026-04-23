import { pgTable, serial, text, integer, jsonb, timestamp } from "drizzle-orm/pg-core";

export const searchesTable = pgTable("searches", {
  id: serial("id").primaryKey(),
  profile: jsonb("profile").notNull(),
  summary: text("summary").notNull().default(""),
  createdAt: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
});

export const schemesTable = pgTable("schemes", {
  id: serial("id").primaryKey(),
  searchId: integer("search_id")
    .notNull()
    .references(() => searchesTable.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  category: text("category").notNull(),
  description: text("description").notNull(),
  eligibility: text("eligibility").notNull(),
  benefits: text("benefits").notNull(),
  howToApply: text("how_to_apply").notNull(),
  officialUrl: text("official_url"),
  matchScore: integer("match_score").notNull(),
  matchReason: text("match_reason").notNull(),
});

export type Search = typeof searchesTable.$inferSelect;
export type Scheme = typeof schemesTable.$inferSelect;
