import { NextResponse } from "next/server";
import { SESSION_COOKIE, verifyToken } from "@/lib/auth";

export const runtime = "nodejs";

// Consuming the magic link: verify the signed token, set the session cookie,
// and land the visitor on their private dashboard.
export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token");
  const email = verifyToken(token);

  if (!email) {
    return NextResponse.redirect(new URL("/login?error=invalid", request.url));
  }

  const res = NextResponse.redirect(new URL("/dashboard", request.url));
  res.cookies.set(SESSION_COOKIE, token as string, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}
