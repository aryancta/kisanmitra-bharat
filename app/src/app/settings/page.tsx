"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Key, Save, Eye, EyeOff, ExternalLink, Trash2, ShieldCheck, Info } from "lucide-react";
import { useToast } from "@/components/Toast";

const LS_KEY = "kisanmitra_api_keys";

interface KeySpec {
  id: string;
  label: string;
  desc: string;
  signup: string;
  sponsor?: string;
  placeholder: string;
}

const KEYS: KeySpec[] = [
  {
    id: "databricks",
    label: "Databricks Model Serving",
    desc: "Paste your Databricks personal access token to route Llama-3 serving calls to your workspace. Leave blank to use demo mode with seeded responses.",
    signup: "https://docs.databricks.com/dev-tools/auth/pat.html",
    sponsor: "sponsored by the hackathon — leave blank for demo mode",
    placeholder: "dapi...",
  },
  {
    id: "openai",
    label: "OpenAI (optional fallback)",
    desc: "Free-tier compatible. Used only if you also set 'use_openai' toggle. We never log or store keys on the server.",
    signup: "https://platform.openai.com/api-keys",
    placeholder: "sk-...",
  },
  {
    id: "huggingface",
    label: "Hugging Face (optional)",
    desc: "Free tier. Used when you want to swap the local multilingual-e5 model for a hosted inference endpoint.",
    signup: "https://huggingface.co/settings/tokens",
    placeholder: "hf_...",
  },
  {
    id: "openweather",
    label: "OpenWeather (optional)",
    desc: "Free tier, 60 calls/min. Enables live district-level weather advisories in chat responses. Seeded fallback used otherwise.",
    signup: "https://openweathermap.org/api",
    placeholder: "owm_...",
  },
];

export default function SettingsPage() {
  const [vals, setVals] = useState<Record<string, string>>({});
  const [show, setShow] = useState<Record<string, boolean>>({});
  const { push } = useToast();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (raw) setVals(JSON.parse(raw));
    } catch {}
  }, []);

  function save() {
    localStorage.setItem(LS_KEY, JSON.stringify(vals));
    push({ kind: "success", title: "Saved — keys live in your browser only" });
  }

  function clearAll() {
    localStorage.removeItem(LS_KEY);
    setVals({});
    push({ kind: "info", title: "Cleared all keys from localStorage" });
  }

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
          Settings
        </div>
        <h1 className="mt-1 text-3xl font-bold text-slate-900 sm:text-4xl">
          API keys & providers
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          All keys are stored in your browser's <span className="font-mono">localStorage</span> under{" "}
          <span className="font-mono">{LS_KEY}</span> and forwarded only on the requests you make. We
          never persist, log, or ship them. Leave blank to run in seeded demo mode — every screen
          stays populated.
        </p>
      </div>

      <div className="mb-6 flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-sm text-kisan-900">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
        <div>
          <div className="font-semibold">Privacy-first defaults</div>
          <p className="mt-0.5 text-slate-700">
            The entire app works out of the box with local seed data. Add a key above any provider to
            unlock live responses. Remove it with the trash icon and you're back to demo mode
            instantly.
          </p>
        </div>
      </div>

      <div className="space-y-4">
        {KEYS.map((k) => (
          <div key={k.id} className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-kisan-50 text-kisan-700">
                  <Key className="h-4 w-4" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <div className="text-sm font-semibold text-slate-900">{k.label}</div>
                    {k.sponsor && (
                      <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[10px] font-bold text-violet-700">
                        {k.sponsor}
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-xs text-slate-600">{k.desc}</p>
                  <a
                    href={k.signup}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1 inline-flex items-center gap-1 text-[11px] font-semibold text-kisan-800 hover:text-kisan-900"
                  >
                    Get a free key <ExternalLink className="h-3 w-3" />
                  </a>
                </div>
              </div>
              <div className="flex items-center gap-1">
                {vals[k.id] && (
                  <button
                    onClick={() =>
                      setVals((v) => {
                        const c = { ...v };
                        delete c[k.id];
                        return c;
                      })
                    }
                    className="grid h-8 w-8 place-items-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-rose-600"
                    aria-label="Remove"
                    title="Remove key"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-slate-200 bg-emerald-50/30 px-3 py-2 focus-within:border-kisan-300 focus-within:bg-white">
              <input
                type={show[k.id] ? "text" : "password"}
                value={vals[k.id] || ""}
                onChange={(e) => setVals((v) => ({ ...v, [k.id]: e.target.value }))}
                placeholder={k.placeholder}
                className="flex-1 bg-transparent font-mono text-sm outline-none"
              />
              <button
                onClick={() => setShow((s) => ({ ...s, [k.id]: !s[k.id] }))}
                className="grid h-7 w-7 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
                aria-label="Toggle visibility"
              >
                {show[k.id] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
        <button
          onClick={clearAll}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-700 hover:border-rose-300 hover:text-rose-700"
        >
          <Trash2 className="h-4 w-4" /> Clear all
        </button>
        <button
          onClick={save}
          className="inline-flex items-center gap-1.5 rounded-lg bg-kisan-700 px-4 py-2 text-sm font-semibold text-white shadow-md hover:bg-kisan-800"
        >
          <Save className="h-4 w-4" /> Save keys
        </button>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
        <Info className="mt-0.5 h-4 w-4 shrink-0" />
        <div>
          Looking for the full story? Open the{" "}
          <Link href="/architecture" className="font-semibold text-kisan-800 hover:text-kisan-900">
            Architecture page
          </Link>{" "}
          to see how these keys flow through the pipeline, or jump straight into{" "}
          <Link href="/chat" className="font-semibold text-kisan-800 hover:text-kisan-900">
            the chat
          </Link>.
        </div>
      </div>
    </div>
  );
}
