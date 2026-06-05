export type Provider = "anthropic" | "openai" | "google" | "mock";

export interface Byok {
  provider: Provider;
  apiKey: string;
  model: string;
}

export interface SummaryResult {
  summary: string;
  actionItems: string[];
}

export interface SummaryRecord extends SummaryResult {
  id: string;
  userId: string;
  sourceText: string;
  createdAt: number;
}
