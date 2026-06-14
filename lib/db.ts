import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { sqliteTable, text } from "drizzle-orm/sqlite-core";
import path from "path";

export const cards = sqliteTable("card", {
  id: text("id").primaryKey(),
  body: text("body").notNull(),
  created_at: text("created_at").notNull(),
  reviewed_at: text("reviewed_at"),
  snoozed_until: text("snoozed_until"),
  zendesk_id: text("zendesk_id"),
  archived_at: text("archived_at"),
  deleted_at: text("deleted_at"),
});

const DB_PATH = process.env.DB_PATH ?? path.join(process.cwd(), "deck.db");

const sqlite = new Database(DB_PATH);

sqlite.exec(`
  CREATE TABLE IF NOT EXISTS card (
    id TEXT PRIMARY KEY,
    body TEXT NOT NULL,
    created_at TEXT NOT NULL,
    reviewed_at TEXT,
    snoozed_until TEXT,
    zendesk_id TEXT,
    archived_at TEXT,
    deleted_at TEXT
  )
`);

export const db = drizzle(sqlite, { schema: { cards } });
