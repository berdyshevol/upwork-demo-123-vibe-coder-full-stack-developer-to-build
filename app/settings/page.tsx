import Link from "next/link";
import SettingsForm from "@/components/SettingsForm";

export default function SettingsPage() {
  return (
    <div className="mx-auto max-w-xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Bring your own key (BYOK). Pick a provider, paste your API key, and choose a model. The
          rest of the app works without a key — you only need one to generate live summaries.
        </p>
      </div>

      <SettingsForm />

      <p className="mt-6 text-sm">
        <Link href="/dashboard" className="text-brand-600 hover:underline dark:text-brand-400">
          ← Back to dashboard
        </Link>
      </p>
    </div>
  );
}
