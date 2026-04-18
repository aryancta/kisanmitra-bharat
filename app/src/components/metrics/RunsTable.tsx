"use client";

import { useState } from "react";
import { ChevronDown, Tag } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { MLflowRun } from "@/lib/types";

export function RunsTable({ runs }: { runs: MLflowRun[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <div className="overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-emerald-100 px-5 py-3">
        <div>
          <div className="text-sm font-semibold text-slate-900">MLflow run history</div>
          <div className="text-xs text-slate-500">experiment · kisanmitra-rag</div>
        </div>
        <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">
          {runs.length} runs
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-emerald-100 bg-emerald-50/40 text-left text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              <th className="px-5 py-2.5">Run</th>
              <th className="py-2.5 pr-4">Start</th>
              <th className="py-2.5 pr-4">Model · top_k</th>
              <th className="py-2.5 pr-4">Retr@5</th>
              <th className="py-2.5 pr-4">Faith</th>
              <th className="py-2.5 pr-4">p50 ms</th>
              <th className="py-2.5 pr-4">BhashaBench</th>
              <th className="py-2.5 pr-4 w-10"></th>
            </tr>
          </thead>
          <tbody>
            {runs.map((r) => (
              <RunRow
                key={r.run_id}
                r={r}
                open={openId === r.run_id}
                onToggle={() => setOpenId(openId === r.run_id ? null : r.run_id)}
              />
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function RunRow({ r, open, onToggle }: { r: MLflowRun; open: boolean; onToggle: () => void }) {
  return (
    <>
      <tr
        className="cursor-pointer border-b border-emerald-50 hover:bg-emerald-50/40"
        onClick={onToggle}
      >
        <td className="px-5 py-2.5">
          <div className="flex items-center gap-2">
            <span className="font-mono text-xs text-slate-700">{r.run_id.slice(0, 8)}</span>
            {r.tags?.stage === "production" && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-1.5 py-0.5 text-[9px] font-bold text-kisan-800">
                <Tag className="h-2.5 w-2.5" /> prod
              </span>
            )}
            {r.tags?.kind === "bhashabench_eval" && (
              <span className="inline-flex items-center gap-0.5 rounded-full bg-violet-50 px-1.5 py-0.5 text-[9px] font-bold text-violet-800">
                bhashabench
              </span>
            )}
          </div>
        </td>
        <td className="py-2.5 pr-4 text-xs text-slate-500">
          {new Date(r.start_time).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
        </td>
        <td className="py-2.5 pr-4 text-xs">
          {r.params.model} · k={r.params.top_k}
        </td>
        <td className="py-2.5 pr-4 font-semibold text-kisan-800">
          {(r.metrics.retrieval_at_5 * 100).toFixed(1)}
        </td>
        <td className="py-2.5 pr-4 font-semibold text-sky-800">
          {(r.metrics.faithfulness * 100).toFixed(1)}
        </td>
        <td className="py-2.5 pr-4">{r.metrics.p50_latency_ms}</td>
        <td className="py-2.5 pr-4 font-semibold text-violet-800">
          {(r.metrics.bhashabench_hi_qa * 100).toFixed(1)}
        </td>
        <td className="py-2.5 pr-4">
          <ChevronDown className={`h-4 w-4 transition ${open ? "rotate-180" : ""}`} />
        </td>
      </tr>
      <AnimatePresence initial={false}>
        {open && (
          <tr>
            <td colSpan={8} className="bg-emerald-50/30 px-5 py-4">
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="grid gap-3 md:grid-cols-2"
              >
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Params
                  </div>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-emerald-100 bg-white p-3 text-[11px] leading-relaxed">
{JSON.stringify(r.params, null, 2)}
                  </pre>
                </div>
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                    Metrics · Tags
                  </div>
                  <pre className="mt-1 overflow-x-auto rounded-lg border border-emerald-100 bg-white p-3 text-[11px] leading-relaxed">
{JSON.stringify({ metrics: r.metrics, tags: r.tags }, null, 2)}
                  </pre>
                </div>
              </motion.div>
            </td>
          </tr>
        )}
      </AnimatePresence>
    </>
  );
}
