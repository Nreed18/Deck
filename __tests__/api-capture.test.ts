import { describe, it, expect, vi, beforeEach } from "vitest";
import { NextRequest } from "next/server";

// Mock the db module so tests don't need a real SQLite file
vi.mock("@/lib/db", () => ({
  db: {
    insert: vi.fn().mockReturnValue({
      values: vi.fn().mockReturnValue({
        run: vi.fn(),
      }),
    }),
  },
  cards: {},
}));

// Import after mock is set up
const { POST } = await import("@/app/api/capture/route");

function makeRequest(body: unknown, authHeader?: string): NextRequest {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (authHeader !== undefined) {
    headers["Authorization"] = authHeader;
  }
  return new NextRequest("http://localhost:3000/api/capture", {
    method: "POST",
    headers,
    body: JSON.stringify(body),
  });
}

describe("POST /api/capture", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.DECK_API_KEY = "test-secret-key";
  });

  it("returns 401 when no Authorization header", async () => {
    const req = makeRequest({ body: "hello" });
    const res = await POST(req);
    expect(res.status).toBe(401);
    const json = await res.json();
    expect(json.error).toBe("invalid api key");
  });

  it("returns 401 when wrong Bearer token", async () => {
    const req = makeRequest({ body: "hello" }, "Bearer wrong-key");
    const res = await POST(req);
    expect(res.status).toBe(401);
  });

  it("returns 400 when body is empty string", async () => {
    const req = makeRequest({ body: "" }, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("body is required");
  });

  it("returns 400 when body is only whitespace", async () => {
    const req = makeRequest({ body: "   " }, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 400 when body exceeds 2000 chars", async () => {
    const req = makeRequest({ body: "x".repeat(2001) }, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(400);
    const json = await res.json();
    expect(json.error).toBe("body exceeds 2000 characters");
  });

  it("returns 400 when body field is missing", async () => {
    const req = makeRequest({}, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(400);
  });

  it("returns 200 with id and created_at on valid request", async () => {
    const req = makeRequest({ body: "capture this thought" }, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(200);
    const json = await res.json();
    expect(json.id).toMatch(/^[0-9a-f-]{36}$/); // uuid v4 pattern
    expect(json.created_at).toMatch(/^\d{4}-\d{2}-\d{2}T/); // ISO8601
  });

  it("accepts body at exactly 2000 chars", async () => {
    const req = makeRequest({ body: "x".repeat(2000) }, "Bearer test-secret-key");
    const res = await POST(req);
    expect(res.status).toBe(200);
  });
});
