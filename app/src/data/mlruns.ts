import type { MLflowRun } from "@/lib/types";

const now = Date.now();

function mk(
  run_id: string,
  offset: number,
  params: Record<string, string | number>,
  metrics: MLflowRun["metrics"],
  tags: Record<string, string> = {}
): MLflowRun {
  const start = new Date(now - offset * 3600_000);
  const end = new Date(start.getTime() + 1000 * 60 * (3 + Math.random() * 6));
  return {
    run_id,
    experiment_id: "kisanmitra-rag",
    start_time: start.toISOString(),
    end_time: end.toISOString(),
    params,
    metrics,
    tags,
  };
}

export const SEED_RUNS: MLflowRun[] = [
  mk("e8f2a1d9", 120, { chunk_size: 256, top_k: 3, model: "llama-3-8b", temperature: 0.2, reranker: "none" },
    { retrieval_at_5: 0.71, faithfulness: 0.79, p50_latency_ms: 1800, bhashabench_hi_qa: 0.62 },
    { stage: "baseline", user: "aryan" }),
  mk("a3c4de72", 96, { chunk_size: 384, top_k: 4, model: "llama-3-8b", temperature: 0.2, reranker: "bge" },
    { retrieval_at_5: 0.78, faithfulness: 0.83, p50_latency_ms: 1620, bhashabench_hi_qa: 0.68 }),
  mk("b9d01f84", 72, { chunk_size: 384, top_k: 5, model: "llama-3-8b", temperature: 0.15, reranker: "bge+bm25" },
    { retrieval_at_5: 0.82, faithfulness: 0.86, p50_latency_ms: 1420, bhashabench_hi_qa: 0.72 }),
  mk("f18b26aa", 48, { chunk_size: 384, top_k: 5, model: "llama-3-8b", temperature: 0.1, reranker: "bge+bm25", embed: "me5" },
    { retrieval_at_5: 0.84, faithfulness: 0.88, p50_latency_ms: 1310, bhashabench_hi_qa: 0.74 }),
  mk("c7e9b2f1", 30, { chunk_size: 512, top_k: 5, model: "llama-3-8b-instruct", temperature: 0.1, reranker: "bge+bm25", embed: "me5-large" },
    { retrieval_at_5: 0.86, faithfulness: 0.90, p50_latency_ms: 1250, bhashabench_hi_qa: 0.76 }),
  mk("d2a6e8b0", 12, { chunk_size: 512, top_k: 5, model: "llama-3-8b-instruct", temperature: 0.1, reranker: "bge+bm25", embed: "me5-large", rerank_topn: 20 },
    { retrieval_at_5: 0.87, faithfulness: 0.91, p50_latency_ms: 1210, bhashabench_hi_qa: 0.78 },
    { stage: "production" }),
];
