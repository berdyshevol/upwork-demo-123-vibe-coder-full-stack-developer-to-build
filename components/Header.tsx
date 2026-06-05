import Link from "next/link";
import ThemeToggle from "./ThemeToggle";
import { getSessionEmail } from "@/lib/auth";

export default async function Header() {
  const email = await getSessionEmail();

  return (
    <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-3">
        <Link href={email ? "/dashboard" : "/"} className="flex items-center gap-2 font-semibold">
          <span className="grid h-7 w-7 place-items-center rounded-lg bg-brand-600 text-sm text-white">
            ✦
          </span>
          <span className="hidden sm:inline">Meeting Notes Summarizer</span>
        </Link>

        <nav className="flex items-center gap-2">
          <Link href="/settings" className="btn-ghost">
            Settings
          </Link>
          <ThemeToggle />
          {email ? (
            <form action="/api/auth/logout" method="post" className="flex items-center gap-2">
              <span className="hidden text-sm text-slate-500 sm:inline" data-testid="user-email">
                {email}
              </span>
              <button type="submit" className="btn-ghost" data-testid="logout-btn">
                Log out
              </button>
            </form>
          ) : (
            <Link href="/login" className="btn-primary">
              Sign in
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}
