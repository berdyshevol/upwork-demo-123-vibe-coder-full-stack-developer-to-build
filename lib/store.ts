import crypto from "node:crypto";
import type { SummaryRecord, SummaryResult } from "./types";

// In-memory store. Held on globalThis so it survives dev HMR and is shared by
// every route handler / server component within the same server process.
// Per the demo constraints, no external database is used.
interface Store {
  summaries: SummaryRecord[];
}

const g = globalThis as unknown as { __mnsStore?: Store };
const store: Store = g.__mnsStore ?? (g.__mnsStore = { summaries: [] });

export function addSummary(
  userId: string,
  sourceText: string,
  result: SummaryResult,
): SummaryRecord {
  const record: SummaryRecord = {
    id: crypto.randomUUID(),
    userId,
    sourceText,
    summary: result.summary,
    actionItems: result.actionItems,
    createdAt: Date.now(),
  };
  store.summaries.unshift(record);
  return record;
}

export function listSummaries(userId: string): SummaryRecord[] {
  return store.summaries
    .filter((s) => s.userId === userId)
    .sort((a, b) => b.createdAt - a.createdAt);
}

export function getSummary(userId: string, id: string): SummaryRecord | null {
  const found = store.summaries.find((s) => s.id === id);
  // Ownership enforced here: a summary is only returned to its owner.
  if (!found || found.userId !== userId) return null;
  return found;
}
