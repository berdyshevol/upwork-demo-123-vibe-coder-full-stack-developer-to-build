"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { isAiEnabled, readByok } from "@/lib/byok";
import { summarizeNotes } from "@/lib/llm";
import type { Byok } from "@/lib/types";

export default function SummarizeForm() {
  const router = useRouter();
  const [notes, setNotes] = useState("");
  const [byok, setByok] = useState<Byok | null>(null);
  const [ready, setReady] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // BYOK lives in localStorage, so resolve it on the client after mount.
  useEffect(() => {
    setByok(readByok());
    setReady(true);
  }, []);

  const aiEnabled = isAiEnabled(byok);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!notes.trim()) {
      setError("Please paste some notes before summarizing.");
      return;
    }

    setLoading(true);
    try {
      const result = await summarizeNotes(notes, byok);
      const res = await fetch("/api/summaries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sourceText: notes,
          summary: result.summary,
          actionItems: result.actionItems,
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error ?? "Could not save the summary.");
        return;
      }
      setNotes("");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error
          ? `Summarization failed: ${err.message}`
          : "Summarization failed. Check your API key in Settings.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="card flex flex-col gap-4 p-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="notes" className="text-sm font-medium">
          Paste meeting notes
        </label>
        <textarea
          id="notes"
          name="notes"
          data-testid="notes-input"
          rows={7}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Paste raw notes, a transcript, or a brain-dump here…"
          className="input resize-y font-mono text-sm"
        />
      </div>

      {ready && !aiEnabled && (
        <p
          className="rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-800 dark:bg-amber-500/10 dark:text-amber-300"
          data-testid="byok-hint"
        >
          Choose a provider and paste your API key in{" "}
          <Link href="/settings" className="font-medium underline">
            Settings
          </Link>{" "}
          to enable live AI.
        </p>
      )}

      {error && (
        <p
          className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400"
          data-testid="summarize-error"
        >
          {error}
        </p>
      )}

      <div className="flex items-center gap-3">
        <button
          type="submit"
          data-testid="summarize-btn"
          className="btn-primary"
          disabled={!ready || !aiEnabled || loading}
        >
          {loading ? "Summarizing…" : "Summarize"}
        </button>
        {loading && (
          <span
            className="flex items-center gap-2 text-sm text-slate-500"
            data-testid="summarizing"
            role="status"
          >
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-brand-500 border-t-transparent" />
            Generating summary…
          </span>
        )}
      </div>
    </form>
  );
}
