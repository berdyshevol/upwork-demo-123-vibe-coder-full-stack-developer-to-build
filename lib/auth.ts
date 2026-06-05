import crypto from "node:crypto";
import { cookies } from "next/headers";

export { SESSION_COOKIE } from "./session";
import { SESSION_COOKIE } from "./session";

// Demo-only signing secret. No real secrets/keys are required to run this app;
// magic-link "email" delivery is simulated (the link is shown on screen).
const SECRET = "upwork-demo-meeting-notes-summarizer-signing-secret";

function sign(value: string): string {
  return crypto.createHmac("sha256", SECRET).update(value).digest("base64url");
}

/** Create a signed token that encodes the user's email. */
export function createToken(email: string): string {
  const payload = Buffer.from(email.toLowerCase().trim()).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

/** Verify a signed token and return the email, or null if tampered/invalid. */
export function verifyToken(token: string | undefined | null): string | null {
  if (!token || !token.includes(".")) return null;
  const [payload, mac] = token.split(".");
  if (!payload || !mac) return null;
  const expected = sign(payload);
  const a = Buffer.from(mac);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    return Buffer.from(payload, "base64url").toString("utf8");
  } catch {
    return null;
  }
}

/** Read the authenticated user's email from the session cookie (server only). */
export async function getSessionEmail(): Promise<string | null> {
  const store = await cookies();
  return verifyToken(store.get(SESSION_COOKIE)?.value);
}
