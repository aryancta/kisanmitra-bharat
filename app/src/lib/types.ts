export type Lang = "hi" | "mr" | "ta" | "bn" | "te" | "en";

export interface Citation {
  doc_id: string;
  title: string;
  excerpt: string;
  page: number;
}

export interface MandiCardData {
  commodity: string;
  district: string;
  mandi: string;
  state: string;
  price: number;
  unit: string;
  trend_7d: number[];
  change_pct: number;
}

export interface SchemeCardData {
  scheme_id: string;
  name: string;
  verdict: "eligible" | "maybe" | "not_eligible";
  message: string;
  apply_url: string;
  followups?: { q: string; options: string[]; key: string }[];
}

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: Citation[];
  intent?: "general" | "mandi" | "scheme" | "disease";
  structured?: { kind: "mandi"; data: MandiCardData } | { kind: "scheme"; data: SchemeCardData };
  latency_ms?: number;
  run_id?: string;
  timestamp: number;
  quick_replies?: string[];
}

export interface Doc {
  id: string;
  title: string;
  category: "schemes" | "crops" | "weather" | "mandi" | "general";
  language: Lang;
  source_url: string;
  raw_text: string;
  chunk_count: number;
  preview: string;
}

export interface Chunk {
  id: string;
  document_id: string;
  text: string;
  page: number;
  token_count: number;
  embedding_preview: number[];
}

export interface MLflowRun {
  run_id: string;
  experiment_id: string;
  start_time: string;
  end_time: string;
  params: Record<string, string | number>;
  metrics: {
    retrieval_at_5: number;
    faithfulness: number;
    p50_latency_ms: number;
    bhashabench_hi_qa: number;
  };
  tags: Record<string, string>;
}

export interface MetricsSummary {
  retrieval_at_5: number;
  faithfulness: number;
  p50_latency_ms: number;
  bhashabench_hi_qa: number;
  last_run_at: string;
}
