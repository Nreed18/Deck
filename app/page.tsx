"use client";

import { useState, useRef, useEffect, KeyboardEvent } from "react";

export default function CapturePage() {
  const [body, setBody] = useState("");
  const [status, setStatus] = useState<"idle" | "saving" | "saved" | "error">("idle");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    textareaRef.current?.focus();
  }, []);

  async function save() {
    const trimmed = body.trim();
    if (!trimmed) return;

    setStatus("saving");
    try {
      const res = await fetch("/api/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ body: trimmed }),
      });
      if (!res.ok) throw new Error(await res.text());
      setBody("");
      setStatus("saved");
      setTimeout(() => setStatus("idle"), 800);
    } catch {
      setStatus("error");
      setTimeout(() => setStatus("idle"), 2000);
    } finally {
      textareaRef.current?.focus();
    }
  }

  function onKeyDown(e: KeyboardEvent<HTMLTextAreaElement>) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      save();
    }
  }

  return (
    <main className="flex items-center justify-center min-h-screen p-6">
      <div className="w-full max-w-2xl">
        <textarea
          ref={textareaRef}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="What's on your mind?"
          disabled={status === "saving"}
          className="w-full h-48 bg-zinc-900 text-zinc-100 placeholder-zinc-600 border border-zinc-800 rounded-lg p-4 text-lg resize-none focus:outline-none focus:border-zinc-600 disabled:opacity-50 transition-colors"
        />
        <div className="mt-2 text-xs text-zinc-600 text-right select-none">
          {status === "saving" && "saving…"}
          {status === "saved" && "saved"}
          {status === "error" && "error — try again"}
          {status === "idle" && (body.length > 0 ? "Enter to save" : "Enter to save · Shift+Enter for newline")}
        </div>
      </div>
    </main>
  );
}
