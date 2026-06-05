"use client";

import { useEffect, useState } from "react";
import {
  PROVIDER_LABELS,
  PROVIDER_MODELS,
  clearByok,
  readByok,
  saveByok,
} from "@/lib/byok";
import type { Provider } from "@/lib/types";

type ConfigProvider = Exclude<Provider, "mock">;
const PROVIDERS: ConfigProvider[] = ["anthropic", "openai", "google"];

export default function SettingsForm() {
  const [provider, setProvider] = useState<ConfigProvider>("anthropic");
  const [apiKey, setApiKey] = useState("");
  const [model, setModel] = useState(PROVIDER_MODELS.anthropic[0]);
  const [saved, setSaved] = useState(false);
  const [hasKey, setHasKey] = useState(false);

  // Hydrate from any previously-saved config.
  useEffect(() => {
    const existing = readByok();
    if (existing && existing.provider !== "mock") {
      setProvider(existing.provider);
      setApiKey(existing.apiKey);
      setModel(existing.model);
      setHasKey(true);
    }
  }, []);

  // Keep the model valid whenever the provider changes.
  function onProviderChange(next: ConfigProvider) {
    setProvider(next);
    setModel(PROVIDER_MODELS[next][0]);
    setSaved(false);
  }

  function onSave(e: React.FormEvent) {
    e.preventDefault();
    saveByok({ provider, apiKey: apiKey.trim(), model });
    setHasKey(!!apiKey.trim());
    setSaved(true);
  }

  function onClear() {
    clearByok();
    setApiKey("");
    setHasKey(false);
    setSaved(false);
  }

  return (
    <form onSubmit={onSave} className="card flex flex-col gap-5 p-6">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="provider" className="text-sm font-medium">
          AI provider
        </label>
        <select
          id="provider"
          name="provider"
          value={provider}
          onChange={(e) => onProviderChange(e.target.value as ConfigProvider)}
          className="input"
        >
          {PROVIDERS.map((p) => (
            <option key={p} value={p}>
              {PROVIDER_LABELS[p]}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="apiKey" className="text-sm font-medium">
          {PROVIDER_LABELS[provider]} API key
        </label>
        <input
          id="apiKey"
          name="apiKey"
          type="password"
          autoComplete="off"
          value={apiKey}
          onChange={(e) => {
            setApiKey(e.target.value);
            setSaved(false);
          }}
          placeholder={`Paste your ${PROVIDER_LABELS[provider]} key`}
          className="input"
        />
        <p className="text-xs text-slate-500">
          Stored only in your browser&apos;s localStorage. Calls go directly from your browser to
          the provider — never through our server.
        </p>
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="model" className="text-sm font-medium">
          Model
        </label>
        <select
          id="model"
          name="model"
          value={model}
          onChange={(e) => {
            setModel(e.target.value);
            setSaved(false);
          }}
          className="input"
        >
          {PROVIDER_MODELS[provider].map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" className="btn-primary" data-testid="save-byok">
          Save
        </button>
        <button type="button" onClick={onClear} className="btn-ghost" data-testid="clear-byok">
          Clear
        </button>
        {saved && (
          <span className="text-sm text-green-600 dark:text-green-400" data-testid="saved-msg">
            Saved ✓
          </span>
        )}
        {hasKey && !saved && (
          <span className="text-sm text-slate-500">A key is currently configured.</span>
        )}
      </div>
    </form>
  );
}
