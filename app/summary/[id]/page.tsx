import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { getSessionEmail } from "@/lib/auth";
import { getSummary } from "@/lib/store";

export const dynamic = "force-dynamic";

export default async function SummaryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const email = await getSessionEmail();
  if (!email) redirect("/login");

  const { id } = await params;
  // getSummary enforces ownership: another user's id resolves to null -> 404.
  const summary = getSummary(email, id);
  if (!summary) notFound();

  const created = new Date(summary.createdAt).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-6">
      <Link href="/dashboard" className="text-sm text-brand-600 hover:underline dark:text-brand-400">
        ← Back to dashboard
      </Link>

      <div className="card p-6">
        <h1 className="text-2xl font-bold">Summary</h1>
        <p className="mt-1 text-xs text-slate-500">{created}</p>
        <p className="mt-4 leading-relaxed text-slate-800 dark:text-slate-200">
          {summary.summary}
        </p>
      </div>

      <div className="card p-6">
        <h2 className="text-lg font-semibold">Action Items</h2>
        {summary.actionItems.length === 0 ? (
          <p className="mt-2 text-sm text-slate-500">No action items were extracted.</p>
        ) : (
          <ul className="mt-3 flex flex-col gap-2">
            {summary.actionItems.map((item, i) => (
              <li key={i} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-semibold text-brand-700 dark:bg-brand-500/20 dark:text-brand-300">
                  {i + 1}
                </span>
                <span className="text-slate-800 dark:text-slate-200">{item}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <details className="card p-6">
        <summary className="cursor-pointer text-sm font-medium text-slate-600 dark:text-slate-400">
          Original notes
        </summary>
        <pre className="mt-3 whitespace-pre-wrap font-mono text-xs text-slate-600 dark:text-slate-400">
          {summary.sourceText}
        </pre>
      </details>
    </div>
  );
}
