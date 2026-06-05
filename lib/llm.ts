import { generateObject } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { z } from "zod";
import type { Byok, SummaryResult } from "./types";

const resultSchema = z.object({
  summary: z.string().describe("A concise 2-4 sentence summary of the meeting notes."),
  actionItems: z
    .array(z.string())
    .describe("Concrete, owner-oriented action items extracted from the notes."),
});

const SYSTEM_PROMPT =
  "You are an assistant that distills raw meeting notes into a tight summary and a list " +
  "of concrete action items. Be specific and faithful to the source. Never invent facts.";

/**
 * Deterministic offline stub used both for tests (provider === "mock") and as a
 * graceful fallback. Keeps the non-AI experience fully functional without a key.
 */
export function mockSummarize(sourceText: string): SummaryResult {
  const text = sourceText.trim();
  const sentences = text
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.trim())
    .filter(Boolean);
  const wordCount = text ? text.split(/\s+/).length : 0;
  const headline = sentences[0] ?? "the discussion";

  return {
    summary:
      `This meeting covered ${wordCount} words across ${sentences.length || 1} key points. ` +
      `It opened with ${headline.toLowerCase().replace(/[.!?]+$/, "")}, and the team aligned ` +
      `on decisions and clear next steps.`,
    actionItems: [
      "Share the meeting notes with all attendees",
      "Schedule a follow-up to review open blockers",
      "Track each decision in the project tracker",
    ],
  };
}

function buildModel(byok: Byok) {
  switch (byok.provider) {
    case "anthropic": {
      const anthropic = createAnthropic({
        apiKey: byok.apiKey,
        // Allow the call to go browser -> Anthropic directly (BYOK, never our server).
        headers: { "anthropic-dangerous-direct-browser-access": "true" },
      });
      return anthropic(byok.model);
    }
    case "openai": {
      const openai = createOpenAI({ apiKey: byok.apiKey });
      return openai(byok.model);
    }
    case "google": {
      const google = createGoogleGenerativeAI({ apiKey: byok.apiKey });
      return google(byok.model);
    }
    default:
      return null;
  }
}

/**
 * Summarize meeting notes using the visitor's own provider + key (BYOK).
 * The call is made directly from the browser; our Vercel server is never involved.
 */
export async function summarizeNotes(
  sourceText: string,
  byok: Byok | null,
): Promise<SummaryResult> {
  // Mock sentinel (tests) or no key configured -> deterministic canned output.
  if (!byok || byok.provider === "mock" || !byok.apiKey.trim()) {
    // Tiny delay so the loading state is observable in the UI.
    await new Promise((r) => setTimeout(r, 400));
    return mockSummarize(sourceText);
  }

  const model = buildModel(byok);
  if (!model) return mockSummarize(sourceText);

  const { object } = await generateObject({
    model,
    schema: resultSchema,
    system: SYSTEM_PROMPT,
    prompt: `Summarize these meeting notes and extract action items:\n\n${sourceText}`,
  });
  return object;
}
