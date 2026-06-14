import { NextRequest, NextResponse } from "next/server";
import { v4 as uuidv4 } from "uuid";
import { db, cards } from "@/lib/db";

export async function POST(req: NextRequest) {
  const apiKey = process.env.DECK_API_KEY;
  const auth = req.headers.get("authorization") ?? "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";

  if (!apiKey || token !== apiKey) {
    return NextResponse.json({ error: "invalid api key" }, { status: 401 });
  }

  let body: string;
  try {
    const payload = await req.json();
    body = typeof payload.body === "string" ? payload.body.trim() : "";
  } catch {
    return NextResponse.json({ error: "body is required" }, { status: 400 });
  }

  if (!body) {
    return NextResponse.json({ error: "body is required" }, { status: 400 });
  }
  if (body.length > 2000) {
    return NextResponse.json({ error: "body exceeds 2000 characters" }, { status: 400 });
  }

  const id = uuidv4();
  const created_at = new Date().toISOString();

  db.insert(cards).values({ id, body, created_at }).run();

  return NextResponse.json({ id, created_at });
}
