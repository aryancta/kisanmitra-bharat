import type { MLflowRun } from "@/lib/types";
import { SEED_RUNS } from "@/data/mlruns";

let runs: MLflowRun[] = [...SEED_RUNS].sort(
  (a, b) => new Date(b.start_time).getTime() - new Date(a.start_time).getTime()
);

export function getRuns(limit = 10) {
  return runs.slice(0, limit);
}

export function addRun(run: MLflowRun) {
  runs = [run, ...runs].slice(0, 50);
}

export function summary() {
  const latest = runs[0];
  return {
    retrieval_at_5: latest.metrics.retrieval_at_5,
    faithfulness: latest.metrics.faithfulness,
    p50_latency_ms: latest.metrics.p50_latency_ms,
    bhashabench_hi_qa: latest.metrics.bhashabench_hi_qa,
    last_run_at: latest.start_time,
  };
}

export function allRuns() {
  return runs;
}
