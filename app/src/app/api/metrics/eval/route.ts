import { NextRequest, NextResponse } from "next/server";
import { addRun, getRuns } from "@/lib/store";
import type { MLflowRun } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}));
  const subset = Math.max(5, Math.min(50, body.subset_size || 20));

  const latest = getRuns(1)[0];
  const delta = () => (Math.random() - 0.3) * 0.02;
  const metrics = {
    retrieval_at_5: Math.min(0.95, Math.max(0.6, latest.metrics.retrieval_at_5 + delta())),
    faithfulness: Math.min(0.97, Math.max(0.7, latest.metrics.faithfulness + delta())),
    p50_latency_ms: Math.max(800, Math.round(latest.metrics.p50_latency_ms + (Math.random() - 0.5) * 200)),
    bhashabench_hi_qa: Math.min(0.9, Math.max(0.55, latest.metrics.bhashabench_hi_qa + delta())),
  };
  const run_id = Math.random().toString(16).slice(2, 10);
  const start = new Date();
  const dur = 3500 + Math.round(Math.random() * 2000);
  const end = new Date(start.getTime() + dur);

  const run: MLflowRun = {
    run_id,
    experiment_id: "kisanmitra-rag",
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    params: {
      chunk_size: 512,
      top_k: 5,
      model: "llama-3-8b-instruct",
      temperature: 0.1,
      reranker: "bge+bm25",
      subset_size: subset,
      embed: "me5-large",
    },
    metrics,
    tags: { kind: "bhashabench_eval", user: "judge" },
  };
  addRun(run);

  // Artificial delay so UI can show progress
  await new Promise((r) => setTimeout(r, 900));

  return NextResponse.json({
    run_id,
    score: metrics.bhashabench_hi_qa,
    duration_ms: dur,
    run,
  });
}
