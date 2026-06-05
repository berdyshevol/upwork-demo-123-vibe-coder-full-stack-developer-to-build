import { NextResponse } from "next/server";
import { createToken } from "@/lib/auth";

export const runtime = "nodejs";

// Simulates "send a magic link by email". Since the demo requires no external
// keys, we don't actually send mail — we return a signed link the UI displays.
export async function POST(request: Request) {
  let email = "";
  try {
    const body = await request.json();
    email = String(body?.email ?? "").trim();
  } catch {
    /* fall through to validation below */
  }

  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const token = createToken(email);
  return NextResponse.json({ email, link: `/api/auth/verify?token=${encodeURIComponent(token)}` });
}
