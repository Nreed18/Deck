"use server";

import { db, cards } from "@/lib/db";
import { v4 as uuidv4 } from "uuid";

export async function captureCard(body: string): Promise<{ id: string; created_at: string }> {
  const trimmed = body.trim();
  if (!trimmed) throw new Error("body is required");
  if (trimmed.length > 2000) throw new Error("body exceeds 2000 characters");

  const id = uuidv4();
  const created_at = new Date().toISOString();
  db.insert(cards).values({ id, body: trimmed, created_at }).run();
  return { id, created_at };
}
