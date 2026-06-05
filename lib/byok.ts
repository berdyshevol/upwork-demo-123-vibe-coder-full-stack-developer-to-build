import type { Byok, Provider } from "./types";

export const BYOK_KEY = "byok";

export const PROVIDER_LABELS: Record<Exclude<Provider, "mock">, string> = {
  anthropic: "Anthropic",
  openai: "OpenAI",
  google: "Google",
};

// First entry of each list is the default model for that provider.
export const PROVIDER_MODELS: Record<Exclude<Provider, "mock">, string[]> = {
  anthropic: ["claude-haiku-4-5", "claude-sonnet-4-6", "claude-opus-4-7"],
  openai: ["gpt-4o-mini", "gpt-4o", "o1-mini"],
  google: ["gemini-2.0-flash", "gemini-2.5-pro"],
};

/** Read the visitor's saved BYOK config from localStorage (client only). */
export function readByok(): Byok | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(BYOK_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<Byok>;
    if (!parsed.provider || !parsed.apiKey || !parsed.model) return null;
    return parsed as Byok;
  } catch {
    return null;
  }
}

export function saveByok(byok: Byok): void {
  window.localStorage.setItem(BYOK_KEY, JSON.stringify(byok));
}

export function clearByok(): void {
  window.localStorage.removeItem(BYOK_KEY);
}

/** AI is enabled when a provider + non-empty key are configured. */
export function isAiEnabled(byok: Byok | null): boolean {
  return !!byok && !!byok.apiKey.trim();
}
