import { NextResponse } from "next/server";
import { getSessionEmail } from "@/lib/auth";
import { addSummary } from "@/lib/store";

export const runtime = "nodejs";

// Persist a summary the browser already generated (BYOK keeps generation client-side).
// The owner is taken from the session cookie, never the request body.
export async function POST(request: Request) {
  const email = await getSessionEmail();
  if (!email) {
    return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  }

  let body: { sourceText?: string; summary?: string; actionItems?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid body." }, { status: 400 });
  }

  const sourceText = String(body.sourceText ?? "").trim();
  const summary = String(body.summary ?? "").trim();
  const actionItems = Array.isArray(body.actionItems)
    ? body.actionItems.map((x) => String(x))
    : [];

  if (!sourceText || !summary) {
    return NextResponse.json({ error: "Missing summary content." }, { status: 400 });
  }

  const record = addSummary(email, sourceText, { summary, actionItems });
  return NextResponse.json({ id: record.id }, { status: 201 });
}
