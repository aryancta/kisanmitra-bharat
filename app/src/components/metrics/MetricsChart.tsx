"use client";

import { LineChart, Line, XAxis, YAxis, Tooltip, Legend, ResponsiveContainer, CartesianGrid } from "recharts";
import type { MLflowRun } from "@/lib/types";

export function MetricsChart({ runs }: { runs: MLflowRun[] }) {
  const data = [...runs]
    .reverse()
    .map((r, i) => ({
      name: `run ${i + 1}`,
      short: r.run_id.slice(0, 6),
      retrieval: +(r.metrics.retrieval_at_5 * 100).toFixed(1),
      faithfulness: +(r.metrics.faithfulness * 100).toFixed(1),
      bhashabench: +(r.metrics.bhashabench_hi_qa * 100).toFixed(1),
      latency: +(r.metrics.p50_latency_ms / 1000).toFixed(2),
    }));

  return (
    <div className="h-80 w-full rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <div className="text-sm font-semibold text-slate-900">Metric evolution across runs</div>
          <div className="text-xs text-slate-500">% values on left axis, latency (s) on right</div>
        </div>
        <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
          Experiment · kisanmitra-rag
        </div>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data} margin={{ top: 10, right: 20, left: 0, bottom: 0 }}>
          <CartesianGrid stroke="#e5f3ea" strokeDasharray="3 3" />
          <XAxis dataKey="short" tick={{ fontSize: 10 }} />
          <YAxis yAxisId="left" tick={{ fontSize: 10 }} domain={[50, 100]} unit="%" width={40} />
          <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 10 }} unit="s" width={30} />
          <Tooltip
            contentStyle={{
              borderRadius: 10,
              borderColor: "#bbf7d0",
              fontSize: 12,
            }}
          />
          <Legend wrapperStyle={{ fontSize: 11 }} />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="retrieval"
            stroke="#15803d"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            animationDuration={800}
            name="Retrieval@5"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="faithfulness"
            stroke="#0ea5e9"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            animationDuration={1000}
            name="Faithfulness"
          />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="bhashabench"
            stroke="#7c3aed"
            strokeWidth={2.5}
            dot={{ r: 3 }}
            animationDuration={1200}
            name="BhashaBench hi-QA"
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="latency"
            stroke="#f97316"
            strokeWidth={2.5}
            strokeDasharray="4 4"
            dot={{ r: 2 }}
            animationDuration={1400}
            name="p50 latency (s)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
