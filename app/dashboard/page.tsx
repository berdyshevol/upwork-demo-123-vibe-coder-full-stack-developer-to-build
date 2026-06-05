import Link from "next/link";
import { redirect } from "next/navigation";
import SummarizeForm from "@/components/SummarizeForm";
import { getSessionEmail } from "@/lib/auth";
import { listSummaries } from "@/lib/store";

export const dynamic = "force-dynamic";

function formatDate(ts: number): string {
  return new Date(ts).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
}

export default async function DashboardPage() {
  const email = await getSessionEmail();
  if (!email) redirect("/login");

  const summaries = listSummaries(email);

  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
      <section className="flex flex-col gap-4">
        <div>
          <h1 className="text-2xl font-bold">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Signed in as <span className="font-medium">{email}</span>
          </p>
        </div>
        <SummarizeForm />
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-lg font-semibold">
          Your summaries{" "}
          <span className="text-sm font-normal text-slate-500">({summaries.length})</span>
        </h2>

        {summaries.length === 0 ? (
          <div className="card p-6 text-sm text-slate-500">
            No summaries yet. Paste some notes and hit{" "}
            <span className="font-medium">Summarize</span> to create your first recap.
          </div>
        ) : (
          <ul className="flex flex-col gap-3">
            {summaries.map((s) => (
              <li key={s.id}>
                <Link
                  href={`/summary/${s.id}`}
                  data-testid="summary-item"
                  className="card block p-4 transition-colors hover:border-brand-400"
                >
                  <p className="line-clamp-2 text-sm text-slate-800 dark:text-slate-200">
                    {s.summary}
                  </p>
                  <div className="mt-2 flex items-center gap-3 text-xs text-slate-500">
                    <span>{formatDate(s.createdAt)}</span>
                    <span>·</span>
                    <span>
                      {s.actionItems.length} action item
                      {s.actionItems.length === 1 ? "" : "s"}
                    </span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
