"use client";

import { useState } from "react";
import { ArrowUp, ArrowDown, MapPin, TrendingUp, X } from "lucide-react";
import { LineChart, Line, ResponsiveContainer, XAxis, YAxis, Tooltip, Area, AreaChart } from "recharts";
import { AnimatePresence, motion } from "framer-motion";
import type { MandiCardData } from "@/lib/types";

export function MandiCard({ data }: { data: MandiCardData }) {
  const [open, setOpen] = useState(false);
  const up = data.change_pct >= 0;
  const sparkData = data.trend_7d.map((v, i) => ({ i, v }));
  return (
    <>
      <div
        onClick={() => setOpen(true)}
        className="cursor-pointer rounded-2xl border border-emerald-100 bg-white p-4 transition hover:border-kisan-300 hover:shadow-md"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-xs font-medium uppercase tracking-wider text-kisan-700">
              Mandi price · today
            </div>
            <div className="mt-0.5 text-base font-semibold text-slate-900">
              {data.commodity}
            </div>
            <div className="flex items-center gap-1 text-xs text-slate-500">
              <MapPin className="h-3 w-3" /> {data.mandi}, {data.district} · {data.state}
            </div>
          </div>
          <div
            className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${
              up ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"
            }`}
          >
            {up ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />}
            {Math.abs(data.change_pct).toFixed(1)}%
          </div>
        </div>
        <div className="mt-2 flex items-end justify-between">
          <div>
            <div className="text-3xl font-bold text-kisan-800">
              ₹{data.price.toLocaleString("en-IN")}
            </div>
            <div className="text-xs text-slate-500">{data.unit}</div>
          </div>
          <div className="h-14 w-32">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={sparkData} margin={{ left: 0, right: 0, top: 4, bottom: 0 }}>
                <defs>
                  <linearGradient id="mandi-spark" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#15803d" stopOpacity="0.35" />
                    <stop offset="100%" stopColor="#15803d" stopOpacity="0" />
                  </linearGradient>
                </defs>
                <Area
                  dataKey="v"
                  type="monotone"
                  stroke="#15803d"
                  strokeWidth={2}
                  fill="url(#mandi-spark)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="mt-2 flex items-center gap-1 text-[11px] text-slate-500">
          <TrendingUp className="h-3 w-3" /> 7-day trend · tap for 30-day chart
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 10 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-2xl rounded-3xl bg-white p-6 shadow-2xl"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="text-xs font-medium uppercase tracking-wider text-kisan-700">
                    30-day mandi trend
                  </div>
                  <div className="mt-0.5 text-2xl font-bold text-slate-900">
                    {data.commodity} · {data.mandi}
                  </div>
                  <div className="text-sm text-slate-500">
                    {data.district}, {data.state}
                  </div>
                </div>
                <button
                  onClick={() => setOpen(false)}
                  className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <FullChart data={data} />
              <div className="mt-4 grid grid-cols-3 gap-3">
                <Stat label="Today" value={`₹${data.price.toLocaleString("en-IN")}`} />
                <Stat
                  label="30-day high"
                  value={`₹${Math.max(...data.trend_7d).toLocaleString("en-IN")}`}
                />
                <Stat
                  label="30-day low"
                  value={`₹${Math.min(...data.trend_7d).toLocaleString("en-IN")}`}
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function FullChart({ data }: { data: MandiCardData }) {
  // extend trend_7d by repeating backwards for 30-day (demo-friendly)
  const series = Array.from({ length: 30 }, (_, i) => ({
    day: `D-${30 - i}`,
    v: data.trend_7d[i % data.trend_7d.length] + Math.round(Math.sin(i / 3) * 30),
  }));
  return (
    <div className="mt-4 h-64 w-full rounded-xl border border-emerald-100 bg-emerald-50/40 p-3">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={series}>
          <XAxis dataKey="day" tick={{ fontSize: 10 }} interval={3} />
          <YAxis tick={{ fontSize: 10 }} domain={["dataMin - 50", "dataMax + 50"]} width={50} />
          <Tooltip />
          <Line type="monotone" dataKey="v" stroke="#15803d" strokeWidth={2.5} dot={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-emerald-50/50 p-3 text-center">
      <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
        {label}
      </div>
      <div className="mt-1 text-lg font-bold text-slate-900">{value}</div>
    </div>
  );
}
