"use client";

import { BookOpen } from "lucide-react";
import type { Citation } from "@/lib/types";

export function CitationChip({
  idx,
  citation,
  onOpen,
}: {
  idx: number;
  citation: Citation;
  onOpen: () => void;
}) {
  return (
    <button
      onClick={onOpen}
      title={citation.title}
      className="group inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-kisan-800 transition hover:bg-emerald-100"
    >
      <span className="grid h-4 w-4 place-items-center rounded bg-kisan-700 text-[9px] font-bold text-white">
        {idx}
      </span>
      <span className="max-w-[200px] truncate">
        {citation.title.replace(/^[^—–-]+[—–-]\s*/, "").slice(0, 30)}
      </span>
      <span className="text-slate-400">· p.{citation.page}</span>
      <BookOpen className="h-3 w-3 opacity-0 transition group-hover:opacity-60" />
    </button>
  );
}
