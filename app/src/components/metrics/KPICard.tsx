"use client";

import { ArrowDown, ArrowUp, Minus } from "lucide-react";

export function KPICard({
  label,
  value,
  delta,
  icon,
  accent,
  suffix,
  format = "pct",
}: {
  label: string;
  value: number;
  delta?: number;
  icon: React.ReactNode;
  accent: "kisan" | "sky" | "saffron" | "violet";
  suffix?: string;
  format?: "pct" | "ms" | "num";
}) {
  const display =
    format === "pct" ? `${Math.round(value * 100)}%` :
    format === "ms" ? `${(value / 1000).toFixed(2)}s` : `${value}`;
  const colors = {
    kisan: "from-emerald-50 to-white text-kisan-800 border-emerald-100",
    sky: "from-sky-50 to-white text-sky-800 border-sky-100",
    saffron: "from-orange-50 to-white text-orange-800 border-orange-100",
    violet: "from-violet-50 to-white text-violet-800 border-violet-100",
  }[accent];
  const iconBg = {
    kisan: "bg-emerald-100 text-kisan-700",
    sky: "bg-sky-100 text-sky-700",
    saffron: "bg-orange-100 text-orange-700",
    violet: "bg-violet-100 text-violet-700",
  }[accent];

  const deltaIcon = delta === undefined ? null : delta > 0 ? <ArrowUp className="h-3 w-3" /> : delta < 0 ? <ArrowDown className="h-3 w-3" /> : <Minus className="h-3 w-3" />;
  const deltaColor = delta === undefined ? "" : delta > 0 ? "text-emerald-700 bg-emerald-50" : delta < 0 ? "text-rose-700 bg-rose-50" : "text-slate-500 bg-slate-50";

  return (
    <div className={`group rounded-2xl border bg-gradient-to-br ${colors} p-5 shadow-sm transition hover:shadow-md`}>
      <div className="flex items-start justify-between">
        <div className={`grid h-10 w-10 place-items-center rounded-xl ${iconBg}`}>{icon}</div>
        {delta !== undefined && (
          <div className={`inline-flex items-center gap-0.5 rounded-md px-1.5 py-0.5 text-[11px] font-semibold ${deltaColor}`}>
            {deltaIcon}
            {Math.abs(delta).toFixed(1)}%
          </div>
        )}
      </div>
      <div className="mt-5">
        <div className="text-xs font-semibold uppercase tracking-wider text-slate-500">
          {label}
        </div>
        <div className="mt-1 text-3xl font-bold text-slate-900">
          {display} {suffix && <span className="text-base font-medium text-slate-500">{suffix}</span>}
        </div>
      </div>
    </div>
  );
}
