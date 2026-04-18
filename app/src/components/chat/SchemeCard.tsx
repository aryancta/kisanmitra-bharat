"use client";

import { CheckCircle2, AlertCircle, XCircle, ExternalLink } from "lucide-react";
import type { SchemeCardData } from "@/lib/types";

export function SchemeCard({ data }: { data: SchemeCardData }) {
  const cfg = {
    eligible: {
      bg: "bg-emerald-50 border-emerald-200",
      icon: <CheckCircle2 className="h-5 w-5 text-emerald-600" />,
      label: "Eligible ✓",
      labelBg: "bg-emerald-600 text-white",
      btn: "bg-emerald-600 hover:bg-emerald-700",
    },
    maybe: {
      bg: "bg-amber-50 border-amber-200",
      icon: <AlertCircle className="h-5 w-5 text-amber-600" />,
      label: "Check further",
      labelBg: "bg-amber-500 text-white",
      btn: "bg-amber-500 hover:bg-amber-600",
    },
    not_eligible: {
      bg: "bg-rose-50 border-rose-200",
      icon: <XCircle className="h-5 w-5 text-rose-600" />,
      label: "Not eligible",
      labelBg: "bg-rose-500 text-white",
      btn: "bg-slate-600 hover:bg-slate-700",
    },
  }[data.verdict];

  return (
    <div className={`rounded-2xl border p-4 ${cfg.bg}`}>
      <div className="flex items-start gap-3">
        {cfg.icon}
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <div className="text-sm font-semibold text-slate-900">{data.name}</div>
            <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${cfg.labelBg}`}>
              {cfg.label}
            </span>
          </div>
          <p className="mt-1.5 text-sm text-slate-700">{data.message}</p>
          <a
            href={data.apply_url}
            target="_blank"
            rel="noreferrer"
            className={`mt-3 inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white ${cfg.btn}`}
          >
            Apply here <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>
    </div>
  );
}
