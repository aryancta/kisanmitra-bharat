"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ExternalLink, X, BookOpen } from "lucide-react";
import type { Citation } from "@/lib/types";

export function SourceSheet({
  open,
  citation,
  citIdx,
  onClose,
}: {
  open: boolean;
  citation: Citation | null;
  citIdx: number;
  onClose: () => void;
}) {
  return (
    <AnimatePresence>
      {open && citation && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-40 bg-slate-900/40"
          />
          <motion.aside
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 30, stiffness: 260 }}
            className="fixed right-0 top-0 z-50 h-full w-full max-w-md overflow-y-auto bg-white shadow-2xl"
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-emerald-100 bg-white/90 px-5 py-4 backdrop-blur">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-kisan-50 text-kisan-700">
                  <BookOpen className="h-4 w-4" />
                </div>
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-kisan-700">
                    Citation [{citIdx}]
                  </div>
                  <div className="text-sm font-semibold text-slate-800">
                    {citation.title}
                  </div>
                </div>
              </div>
              <button onClick={onClose} className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="p-5">
              <div className="mb-3 inline-flex items-center gap-2 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-kisan-800">
                Page {citation.page}
              </div>
              <div className="whitespace-pre-wrap rounded-xl border border-emerald-100 bg-emerald-50/40 p-4 text-sm leading-relaxed text-slate-800 font-deva">
                {citation.excerpt}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-xl border border-slate-100 p-3">
                <div>
                  <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                    Doc ID
                  </div>
                  <div className="font-mono text-xs text-slate-700">{citation.doc_id}</div>
                </div>
                <a
                  href={`/sources?doc=${citation.doc_id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-kisan-800 hover:text-kisan-900"
                >
                  Open in sources <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
