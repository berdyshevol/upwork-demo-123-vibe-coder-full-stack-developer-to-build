"use client";

import { useState } from "react";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [link, setLink] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLink(null);
    setLoading(true);
    try {
      const res = await fetch("/api/auth/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "Something went wrong.");
        return;
      }
      setLink(data.link);
    } catch {
      setError("Network error. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto max-w-md pt-8">
      <div className="card p-6">
        <h1 className="text-2xl font-bold">Sign in</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Enter your email and we&apos;ll send you a magic link to access your dashboard.
        </p>

        <form onSubmit={onSubmit} className="mt-6 flex flex-col gap-3">
          <label htmlFor="email" className="text-sm font-medium">
            Email address
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.com"
            className="input"
          />
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Sending…" : "Send magic link"}
          </button>
        </form>

        {error && (
          <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700 dark:bg-red-500/10 dark:text-red-400">
            {error}
          </p>
        )}

        {link && (
          <div className="mt-6 rounded-lg border border-brand-200 bg-brand-50 p-4 text-sm dark:border-brand-400/30 dark:bg-brand-500/10">
            <p className="font-medium text-brand-700 dark:text-brand-400">
              ✉️ Magic link sent to {email}
            </p>
            <p className="mt-1 text-slate-600 dark:text-slate-400">
              This is a demo, so the email isn&apos;t actually delivered — click below to continue:
            </p>
            <a href={link} data-testid="magic-link" className="btn-primary mt-3">
              Open magic link
            </a>
          </div>
        )}
      </div>
    </div>
  );
}
