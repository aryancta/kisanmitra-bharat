"use client";

import { useState, useRef, useEffect } from "react";
import { Languages, ChevronDown } from "lucide-react";
import { LANGS } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

export function LanguagePill({
  value,
  onChange,
  compact = false,
}: {
  value: Lang;
  onChange: (l: Lang) => void;
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, []);
  const cur = LANGS.find((l) => l.code === value) || LANGS[0];
  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen((v) => !v)}
        aria-label="Choose language"
        className="inline-flex items-center gap-1.5 rounded-full border border-kisan-200 bg-kisan-50 px-2.5 py-1 text-xs font-bold text-kisan-800 hover:bg-kisan-100"
      >
        <Languages className="h-3.5 w-3.5" />
        <span className="font-deva">{compact ? cur.short : cur.native}</span>
        <ChevronDown className="h-3 w-3 opacity-70" />
      </button>
      {open && (
        <div className="absolute bottom-full left-0 z-50 mb-2 w-40 overflow-hidden rounded-xl border border-emerald-100 bg-white shadow-xl">
          {LANGS.map((l) => (
            <button
              key={l.code}
              onClick={() => {
                onChange(l.code);
                setOpen(false);
              }}
              className={`flex w-full items-center justify-between px-3 py-2 text-sm hover:bg-emerald-50 ${
                l.code === value ? "bg-emerald-50 text-kisan-800" : "text-slate-700"
              }`}
            >
              <span className="font-deva">{l.native}</span>
              <span className="text-[10px] uppercase text-slate-400">{l.code}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
