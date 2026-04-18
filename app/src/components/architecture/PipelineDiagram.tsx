"use client";

import { motion } from "framer-motion";
import { Database, Search, Sparkles, LineChart, UploadCloud } from "lucide-react";

export interface NodeMeta {
  id: string;
  title: string;
  subtitle: string;
  icon: React.ElementType;
  accent: string;
  details: {
    what: string;
    why: string;
    stack: string[];
  };
}

export const NODES: NodeMeta[] = [
  {
    id: "ingest",
    title: "Ingest",
    subtitle: "ICAR · PMFBY · Mandi",
    icon: UploadCloud,
    accent: "emerald",
    details: {
      what: "Scheduled loaders pull ICAR PDFs, scheme PDFs, weather bulletins and mandi CSVs, then chunk at 384 tokens with 40-token overlap.",
      why: "The raw corpus is heterogeneous (Hindi PDFs, English CSVs, scanned circulars). Normalisation here guarantees downstream components see clean text + metadata.",
      stack: ["unstructured.io style parser", "langdetect", "pdfplumber", "trafilatura"],
    },
  },
  {
    id: "delta",
    title: "Delta Lake",
    subtitle: "versioned tables",
    icon: Database,
    accent: "sky",
    details: {
      what: "Chunks and metadata land in a Delta-style SQLite table (`documents`, `chunks`, `mandi_prices`). Every ingest is a new version; reads pick the latest.",
      why: "Delta gives us auditability — judges can always trace an answer back to the exact chunk version that produced it.",
      stack: ["sqlite + wal", "delta-rs (python)", "schema evolution"],
    },
  },
  {
    id: "vector",
    title: "Vector Search",
    subtitle: "me5 · 384-d · hybrid",
    icon: Search,
    accent: "violet",
    details: {
      what: "multilingual-e5 embeddings are written to sqlite-vss; hybrid retrieval combines BM25 (Rank-BM25) with cosine re-ranking.",
      why: "Pure vector misses exact keyword hits ('PMFBY', 'KCC'); pure BM25 misses paraphrases. Hybrid + reranker is our secret sauce.",
      stack: ["sentence-transformers/me5", "sqlite-vss", "rank_bm25", "bge-reranker"],
    },
  },
  {
    id: "serving",
    title: "Model Serving",
    subtitle: "Llama-3-8B-Instruct",
    icon: Sparkles,
    accent: "amber",
    details: {
      what: "Retrieved chunks + the question are formatted into a grounded prompt template and sent to the Model Serving endpoint.",
      why: "The prompt enforces 'cite every claim', returning answers in the user's language with numbered citations tied to chunk IDs.",
      stack: ["Databricks Model Serving", "Llama-3-8B-Instruct", "structured output"],
    },
  },
  {
    id: "mlflow",
    title: "MLflow Eval",
    subtitle: "BhashaBench · R@5 · faith",
    icon: LineChart,
    accent: "rose",
    details: {
      what: "Every response is logged as an MLflow run with retrieval@5, faithfulness, latency and BhashaBench scores.",
      why: "Judges (and we) can see objective, reproducible proof of 'works-in-Hindi' — not just a demo screenshot.",
      stack: ["mlflow", "BhashaBench hi-QA", "f1 + embedding sim"],
    },
  },
];

function accentBg(accent: string) {
  switch (accent) {
    case "emerald": return "bg-emerald-100 text-emerald-700";
    case "sky": return "bg-sky-100 text-sky-700";
    case "violet": return "bg-violet-100 text-violet-700";
    case "amber": return "bg-amber-100 text-amber-700";
    case "rose": return "bg-rose-100 text-rose-700";
    default: return "bg-slate-100 text-slate-700";
  }
}

export function PipelineDiagram({ selectedId, onSelect }: { selectedId: string; onSelect: (id: string) => void }) {
  return (
    <div className="overflow-hidden rounded-3xl border border-emerald-100 bg-gradient-to-br from-white via-emerald-50/30 to-sky-50/30 p-6 shadow-sm md:p-10">
      <svg viewBox="0 0 1000 80" className="h-14 w-full">
        <defs>
          <linearGradient id="flow" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#15803d" />
            <stop offset="50%" stopColor="#0ea5e9" />
            <stop offset="100%" stopColor="#f97316" />
          </linearGradient>
        </defs>
        <motion.line
          x1={0} y1={40} x2={1000} y2={40}
          stroke="url(#flow)"
          strokeWidth={3}
          strokeDasharray="6 6"
          initial={{ strokeDashoffset: 1000 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 6, repeat: Infinity, ease: "linear" }}
        />
        {[0.1, 0.3, 0.5, 0.7, 0.9].map((p) => (
          <motion.circle
            key={p}
            r={5}
            fill="url(#flow)"
            initial={{ cx: 0, cy: 40 }}
            animate={{ cx: [0, 1000] }}
            transition={{ duration: 6, repeat: Infinity, ease: "linear", delay: p * 6 }}
          />
        ))}
      </svg>
      <div className="mt-4 grid gap-3 md:grid-cols-5">
        {NODES.map((n, i) => {
          const active = selectedId === n.id;
          const Icon = n.icon;
          return (
            <motion.button
              key={n.id}
              onClick={() => onSelect(n.id)}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              className={`group relative rounded-2xl border p-4 text-left transition ${
                active
                  ? "border-kisan-500 bg-white shadow-lg"
                  : "border-emerald-100 bg-white hover:border-kisan-300 hover:shadow-md"
              }`}
            >
              <div className="flex items-center justify-between">
                <div className={`grid h-10 w-10 place-items-center rounded-xl ${accentBg(n.accent)}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="text-[11px] font-semibold text-slate-400">Step {i + 1}</div>
              </div>
              <div className="mt-3 text-sm font-semibold text-slate-900">{n.title}</div>
              <div className="mt-0.5 text-[11px] text-slate-500">{n.subtitle}</div>
              {active && (
                <motion.div
                  layoutId="ring"
                  className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-kisan-500"
                />
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
