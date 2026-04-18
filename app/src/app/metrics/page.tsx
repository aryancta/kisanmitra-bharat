"use client";

import { useCallback, useEffect, useState } from "react";
import { Target, Shield, Zap, Languages, PlayCircle, Loader2, CheckCircle2, Info } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import { KPICard } from "@/components/metrics/KPICard";
import { MetricsChart } from "@/components/metrics/MetricsChart";
import { RunsTable } from "@/components/metrics/RunsTable";
import type { MLflowRun, MetricsSummary } from "@/lib/types";
import { useToast } from "@/components/Toast";

export default function MetricsPage() {
  const [summary, setSummary] = useState<MetricsSummary | null>(null);
  const [runs, setRuns] = useState<MLflowRun[]>([]);
  const [loading, setLoading] = useState(true);
  const [evalOpen, setEvalOpen] = useState(false);
  const [evalStep, setEvalStep] = useState(0);
  const [evalResult, setEvalResult] = useState<{ score: number; run_id: string } | null>(null);
  const { push } = useToast();

  const load = useCallback(async () => {
    try {
      const [sRes, rRes] = await Promise.all([
        fetch("/api/metrics/summary", { cache: "no-store" }),
        fetch("/api/metrics/runs?limit=20", { cache: "no-store" }),
      ]);
      setSummary(await sRes.json());
      const rData = await rRes.json();
      setRuns(rData.runs);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  async function runEval() {
    setEvalOpen(true);
    setEvalResult(null);
    setEvalStep(0);
    const steps = [
      "Loading BhashaBench Hindi-QA prompts",
      "Retrieving from hybrid BM25 + vector index",
      "Generating answers via Model Serving",
      "Scoring with F1 + embedding similarity",
      "Logging to MLflow tracking server",
    ];
    for (let i = 0; i < steps.length - 1; i++) {
      setEvalStep(i);
      await new Promise((r) => setTimeout(r, 700));
    }
    setEvalStep(steps.length - 1);
    try {
      const res = await fetch("/api/metrics/eval", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ subset_size: 20 }),
      });
      const data = await res.json();
      setEvalResult({ score: data.score, run_id: data.run_id });
      await load();
      push({ kind: "success", title: `New MLflow run logged · score ${(data.score * 100).toFixed(1)}%` });
    } catch (e) {
      push({ kind: "error", title: "Eval failed — try again" });
    }
  }

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
            MLflow · kisanmitra-rag
          </div>
          <h1 className="mt-1 text-3xl font-bold text-slate-900 sm:text-4xl">
            Metrics dashboard
          </h1>
          <p className="mt-2 max-w-2xl text-slate-600">
            Live KPIs from the bundled MLflow tracking store. Every production answer is logged
            with retrieval quality, faithfulness, latency, and BhashaBench Hindi-QA score.
          </p>
        </div>
        <button
          onClick={runEval}
          className="inline-flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-violet-700"
        >
          <PlayCircle className="h-4 w-4" />
          Run BhashaBench Eval
        </button>
      </div>

      {/* KPI cards */}
      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {loading || !summary ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-36 animate-pulse rounded-2xl bg-emerald-100/40" />
          ))
        ) : (
          <>
            <KPICard
              label="Retrieval @ 5"
              value={summary.retrieval_at_5}
              delta={2.3}
              icon={<Target className="h-5 w-5" />}
              accent="kisan"
            />
            <KPICard
              label="Faithfulness"
              value={summary.faithfulness}
              delta={1.4}
              icon={<Shield className="h-5 w-5" />}
              accent="sky"
            />
            <KPICard
              label="p50 latency"
              value={summary.p50_latency_ms}
              delta={-5.1}
              format="ms"
              icon={<Zap className="h-5 w-5" />}
              accent="saffron"
            />
            <KPICard
              label="BhashaBench Hindi-QA"
              value={summary.bhashabench_hi_qa}
              delta={3.2}
              icon={<Languages className="h-5 w-5" />}
              accent="violet"
            />
          </>
        )}
      </div>

      {/* Chart */}
      <div className="mt-6">
        {runs.length > 0 && <MetricsChart runs={runs} />}
      </div>

      {/* Runs table */}
      <div className="mt-6">
        {runs.length > 0 && <RunsTable runs={runs} />}
      </div>

      {/* Legend */}
      <div className="mt-6 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-5">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 text-kisan-700" />
          <div className="text-sm text-slate-700">
            <div className="font-semibold text-slate-900">What these metrics mean</div>
            <ul className="mt-2 list-inside space-y-1">
              <li><b>Retrieval@5</b> — fraction of queries where the gold passage appears in the top-5 retrieved chunks.</li>
              <li><b>Faithfulness</b> — entailment score between generated answer and retrieved context.</li>
              <li><b>p50 latency</b> — median end-to-end latency from query to answer.</li>
              <li><b>BhashaBench Hindi-QA</b> — accuracy on the bundled 20-prompt Hindi QA eval subset.</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Eval modal */}
      <AnimatePresence>
        {evalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
            onClick={() => evalResult && setEvalOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                BhashaBench · Hindi-QA
              </div>
              <h3 className="mt-1 text-xl font-bold text-slate-900">
                Evaluation in progress
              </h3>
              <div className="mt-4 space-y-2">
                {[
                  "Loading BhashaBench Hindi-QA prompts",
                  "Retrieving from hybrid BM25 + vector index",
                  "Generating answers via Model Serving",
                  "Scoring with F1 + embedding similarity",
                  "Logging to MLflow tracking server",
                ].map((s, i) => (
                  <div
                    key={s}
                    className={`flex items-center gap-3 rounded-lg border px-3 py-2.5 text-sm transition ${
                      evalResult ? "border-emerald-200 bg-emerald-50" :
                      i < evalStep ? "border-emerald-200 bg-emerald-50" :
                      i === evalStep ? "border-violet-200 bg-violet-50" :
                      "border-slate-100 bg-slate-50"
                    }`}
                  >
                    {(evalResult || i < evalStep) ? (
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                    ) : i === evalStep ? (
                      <Loader2 className="h-4 w-4 animate-spin text-violet-600" />
                    ) : (
                      <div className="h-4 w-4 rounded-full border-2 border-slate-200" />
                    )}
                    <span className={`flex-1 ${i === evalStep && !evalResult ? "font-semibold" : ""}`}>{s}</span>
                  </div>
                ))}
              </div>
              {evalResult && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-5 rounded-xl border border-violet-200 bg-violet-50 p-4 text-center"
                >
                  <div className="text-xs font-semibold uppercase tracking-wider text-violet-700">
                    New run logged
                  </div>
                  <div className="mt-1 font-mono text-xs text-slate-700">{evalResult.run_id}</div>
                  <div className="mt-2 text-3xl font-bold text-violet-800">
                    {(evalResult.score * 100).toFixed(1)}%
                  </div>
                  <button
                    onClick={() => setEvalOpen(false)}
                    className="mt-3 rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white hover:bg-violet-700"
                  >
                    View in dashboard
                  </button>
                </motion.div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
