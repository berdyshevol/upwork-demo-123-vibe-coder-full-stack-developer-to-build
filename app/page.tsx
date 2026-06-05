import Link from "next/link";

const STEPS = [
  {
    title: "Paste raw notes",
    body: "Drop in messy standup notes, call transcripts, or brainstorm dumps — no formatting required.",
  },
  {
    title: "Summarize with your key",
    body: "Bring your own Anthropic, OpenAI, or Google key. The AI call runs from your browser, never our server.",
  },
  {
    title: "Keep every recap",
    body: "Each summary and its action items are saved to your private dashboard for later reference.",
  },
];

export default function Landing() {
  return (
    <div className="flex flex-col gap-16">
      <section className="flex flex-col items-center gap-6 pt-8 text-center">
        <span className="rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-400/30 dark:bg-brand-500/10 dark:text-brand-400">
          SaaS MVP demo · Next.js + AI SDK
        </span>
        <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
          Turn raw meeting notes into clean summaries and action items
        </h1>
        <p className="max-w-xl text-lg text-slate-600 dark:text-slate-400">
          Sign in with a magic link, paste your notes, and get an instant recap with the decisions
          and the follow-ups — persisted privately to your dashboard.
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <Link href="/login" className="btn-primary px-6 py-2.5 text-base">
            Try it
          </Link>
          <Link href="/settings" className="btn-ghost px-6 py-2.5 text-base">
            Add your API key
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-3">
        {STEPS.map((s, i) => (
          <div key={s.title} className="card p-5">
            <div className="mb-3 grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-sm font-semibold text-white">
              {i + 1}
            </div>
            <h3 className="font-semibold">{s.title}</h3>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{s.body}</p>
          </div>
        ))}
      </section>
    </div>
  );
}
