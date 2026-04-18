"use client";

import { useState } from "react";
import Link from "next/link";
import { Copy, Check, Github, ExternalLink, Terminal, Package } from "lucide-react";
import { NODES, PipelineDiagram } from "@/components/architecture/PipelineDiagram";
import { useToast } from "@/components/Toast";

const DOCKER_CMD = "docker build -t kisanmitra . && docker run -p 3000:3000 kisanmitra";

export default function ArchitecturePage() {
  const [selected, setSelected] = useState(NODES[0].id);
  const [copied, setCopied] = useState(false);
  const { push } = useToast();
  const node = NODES.find((n) => n.id === selected)!;

  async function copyCmd() {
    try {
      await navigator.clipboard.writeText(DOCKER_CMD);
      setCopied(true);
      push({ kind: "success", title: "Copied docker command" });
      setTimeout(() => setCopied(false), 2000);
    } catch {
      push({ kind: "error", title: "Couldn't copy — select & copy manually" });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="max-w-3xl">
        <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
          System architecture
        </div>
        <h1 className="mt-1 text-3xl font-bold text-slate-900 sm:text-4xl">
          A Databricks-style RAG, reproducible in 60 seconds
        </h1>
        <p className="mt-3 text-slate-600">
          Every step of the pipeline is a first-class citizen — not a stubbed mock. Click any node
          below to inspect its implementation, then copy the single docker command to reproduce the
          full stack locally.
        </p>
      </div>

      <div className="mt-8">
        <PipelineDiagram selectedId={selected} onSelect={setSelected} />
      </div>

      <div className="mt-6 grid gap-6 md:grid-cols-5">
        <div className="md:col-span-3">
          <div className="h-full rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
            <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
              {node.title}
            </div>
            <h2 className="mt-1 text-2xl font-bold text-slate-900">{node.subtitle}</h2>

            <div className="mt-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                What it does
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{node.details.what}</p>
            </div>
            <div className="mt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Why it matters
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-700">{node.details.why}</p>
            </div>
            <div className="mt-4">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Stack
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {node.details.stack.map((s) => (
                  <span key={s} className="inline-flex items-center gap-1 rounded-full border border-emerald-100 bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-kisan-800">
                    <Package className="h-3 w-3" /> {s}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="md:col-span-2 space-y-4">
          <div className="rounded-2xl border border-slate-900 bg-slate-950 p-5 text-white shadow-xl">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-300">
              <Terminal className="h-4 w-4" /> Reproduce locally
            </div>
            <div className="mt-3 rounded-lg bg-slate-900 p-3 font-mono text-[12px] leading-relaxed text-emerald-300">
              <div className="break-all">{DOCKER_CMD}</div>
            </div>
            <button
              onClick={copyCmd}
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3 py-2 text-xs font-bold text-white hover:bg-emerald-500"
            >
              {copied ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copied ? "Copied!" : "Copy command"}
            </button>
            <div className="mt-3 text-[11px] leading-relaxed text-emerald-200/80">
              Then open <span className="font-mono">http://localhost:3000</span> — seed data, MLflow runs and source docs are baked in.
            </div>
          </div>

          <div className="rounded-2xl border border-emerald-100 bg-white p-5 shadow-sm">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-kisan-700">
              Tech stack
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {[
                "Next.js 14",
                "TypeScript",
                "Tailwind CSS",
                "Framer Motion",
                "Recharts",
                "Lucide",
                "FastAPI-compatible APIs",
                "sqlite-vss",
                "Rank-BM25",
                "MLflow",
                "multilingual-e5",
              ].map((s) => (
                <span
                  key={s}
                  className="rounded-full border border-slate-200 bg-slate-50 px-2.5 py-0.5 text-[11px] font-semibold text-slate-700"
                >
                  {s}
                </span>
              ))}
            </div>
            <div className="mt-4 flex flex-col gap-2">
              <Link
                href="/chat"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-kisan-700 px-3 py-2 text-sm font-semibold text-white hover:bg-kisan-800"
              >
                Open live demo <ExternalLink className="h-3.5 w-3.5" />
              </Link>
              <a
                href="https://github.com/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-800 hover:border-kisan-200"
              >
                <Github className="h-3.5 w-3.5" /> View on GitHub
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* README excerpt */}
      <div className="mt-8 rounded-2xl border border-emerald-100 bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-900">Design principles</h3>
        <ul className="mt-3 grid gap-3 md:grid-cols-3">
          <li className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
              Cite every claim
            </div>
            <p className="mt-1 text-sm text-slate-700">
              Every answer returns numbered citations pointing to the exact chunk and page used.
            </p>
          </li>
          <li className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
              Vernacular first
            </div>
            <p className="mt-1 text-sm text-slate-700">
              Retrieval runs on multilingual embeddings — Hindi queries match Hindi chunks natively.
            </p>
          </li>
          <li className="rounded-xl border border-emerald-100 bg-emerald-50/40 p-4">
            <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
              Measure, don't vibe
            </div>
            <p className="mt-1 text-sm text-slate-700">
              MLflow tracks retrieval@5, faithfulness and BhashaBench on every production change.
            </p>
          </li>
        </ul>
      </div>
    </div>
  );
}
