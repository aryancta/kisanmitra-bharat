"use client";

import { Leaf } from "lucide-react";
import { motion } from "framer-motion";
import { CitationChip } from "./CitationChip";
import { MandiCard } from "./MandiCard";
import { SchemeCard } from "./SchemeCard";
import type { Citation, Message } from "@/lib/types";

export function MessageBubble({
  m,
  onOpenCitation,
  onQuickReply,
}: {
  m: Message;
  onOpenCitation: (c: Citation, idx: number) => void;
  onQuickReply?: (text: string) => void;
}) {
  const isUser = m.role === "user";
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`flex gap-2 ${isUser ? "justify-end" : "justify-start"}`}
    >
      {!isUser && (
        <div className="mt-1 grid h-8 w-8 shrink-0 place-items-center rounded-full bg-kisan-700 text-white">
          <Leaf className="h-4 w-4" />
        </div>
      )}
      <div className={`max-w-[78%] space-y-2 ${isUser ? "items-end" : "items-start"}`}>
        <div
          className={`whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed chat-shadow font-deva ${
            isUser
              ? "rounded-br-sm bg-kisan-700 text-white"
              : "rounded-bl-sm bg-white text-slate-800"
          }`}
        >
          {m.content}
        </div>

        {m.structured?.kind === "mandi" && <MandiCard data={m.structured.data} />}
        {m.structured?.kind === "scheme" && <SchemeCard data={m.structured.data} />}

        {!isUser && m.citations && m.citations.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {m.citations.slice(0, 3).map((c, i) => (
              <CitationChip
                key={`${m.id}-${i}`}
                idx={i + 1}
                citation={c}
                onOpen={() => onOpenCitation(c, i + 1)}
              />
            ))}
          </div>
        )}

        {!isUser && m.quick_replies && m.quick_replies.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {m.quick_replies.map((q) => (
              <button
                key={q}
                onClick={() => onQuickReply?.(q)}
                className="rounded-full border border-kisan-200 bg-white px-3 py-1 text-xs font-semibold text-kisan-800 shadow-sm transition hover:bg-kisan-50"
              >
                {q}
              </button>
            ))}
          </div>
        )}

        {!isUser && m.latency_ms && (
          <div className="text-[10px] text-slate-400">
            {m.latency_ms}ms · run {m.run_id}
          </div>
        )}
      </div>
    </motion.div>
  );
}
