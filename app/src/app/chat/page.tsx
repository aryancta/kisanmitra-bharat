"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Leaf, Send, Sparkles, RefreshCw } from "lucide-react";
import { LanguagePill } from "@/components/chat/LanguagePill";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { VoiceRecorder } from "@/components/chat/VoiceRecorder";
import { SourceSheet } from "@/components/chat/SourceSheet";
import { STRINGS } from "@/lib/i18n";
import type { Citation, Lang, Message } from "@/lib/types";
import { useToast } from "@/components/Toast";

const LS_LANG = "kisanmitra_lang";
const LS_MSGS = "kisanmitra_history";

const PROMPTS: Record<Lang, { title: string; q: string }[]> = {
  hi: [
    { title: "टमाटर रोग", q: "मेरे टमाटर के पत्ते पीले क्यों हो रहे हैं?" },
    { title: "सोयाबीन भाव", q: "आज इंदौर में सोयाबीन का भाव क्या है?" },
    { title: "PM-Kisan", q: "क्या मुझे पीएम किसान योजना मिल सकती है?" },
    { title: "फसल बीमा", q: "मैं फसल बीमा के लिए कैसे आवेदन करूं?" },
  ],
  mr: [
    { title: "सोयाबीन भाव", q: "आज लातूर मध्ये सोयाबीनचा भाव किती आहे?" },
    { title: "द्राक्षे", q: "द्राक्षांवर डाउनी मिल्ड्यूचा उपचार काय?" },
    { title: "PM-Kisan", q: "PM-Kisan ची पात्रता काय आहे?" },
    { title: "ठिबक", q: "ठिबक सिंचनावर सब्सिडी किती मिळते?" },
  ],
  ta: [
    { title: "மிளகாய் விலை", q: "குண்டூரில் மிளகாய் விலை என்ன?" },
    { title: "தட்டை பூச்சி", q: "மிளகாய் தத்து பூச்சி கட்டுப்பாடு எப்படி?" },
    { title: "KCC", q: "கிசான் கிரெடிட் கார்டு எப்படி பெறுவது?" },
  ],
  bn: [
    { title: "আবহাওয়া", q: "পশ্চিমবঙ্গে আগামী সপ্তাহে বৃষ্টি হবে?" },
    { title: "ধান রোগ", q: "ধানে ব্যাকটেরিয়াল ব্লাইট কীভাবে সামলাবো?" },
    { title: "PMFBY", q: "ফসল বীমা কীভাবে করবো?" },
  ],
  te: [
    { title: "పత్తి ధర", q: "నేడు ఆదిలాబాద్ లో పత్తి ధర ఎంత?" },
    { title: "PMFBY", q: "ప్రధాన మంత్రి ఫసల్ బీమా ఎలా దరఖాస్తు చేయాలి?" },
    { title: "KCC", q: "కిసాన్ క్రెడిట్ కార్డ్ ఎలా పొందాలి?" },
  ],
  en: [
    { title: "Tomato disease", q: "Why are my tomato leaves turning yellow?" },
    { title: "Soybean price", q: "What is today's soybean price at Indore?" },
    { title: "PM-Kisan", q: "Am I eligible for PM-Kisan?" },
    { title: "Drip subsidy", q: "What is the drip irrigation subsidy under PMKSY?" },
  ],
};

function uid() {
  return Math.random().toString(16).slice(2, 10);
}

export default function ChatPage() {
  const [lang, setLang] = useState<Lang>("hi");
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const [cit, setCit] = useState<{ c: Citation; idx: number } | null>(null);
  const [sheetOpen, setSheetOpen] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const { push } = useToast();

  useEffect(() => {
    const storedLang = typeof window !== "undefined" ? (localStorage.getItem(LS_LANG) as Lang | null) : null;
    if (storedLang) setLang(storedLang);
    const stored = typeof window !== "undefined" ? localStorage.getItem(LS_MSGS) : null;
    if (stored) {
      try {
        setMessages(JSON.parse(stored));
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(LS_LANG, lang);
  }, [lang]);

  useEffect(() => {
    if (typeof window !== "undefined") localStorage.setItem(LS_MSGS, JSON.stringify(messages));
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function send(text: string) {
    const content = text.trim();
    if (!content || loading) return;
    const userMsg: Message = {
      id: uid(),
      role: "user",
      content,
      timestamp: Date.now(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const apiKeys =
        typeof window !== "undefined"
          ? JSON.parse(localStorage.getItem("kisanmitra_api_keys") || "{}")
          : {};
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-user-openai-key": apiKeys.openai || "",
          "x-user-databricks-key": apiKeys.databricks || "",
        },
        body: JSON.stringify({
          message: content,
          language: lang,
          session_id: "demo",
          history: nextMessages.slice(-8),
        }),
      });
      if (!res.ok) throw new Error("Chat API failed");
      const data = await res.json();
      const botMsg: Message = {
        id: uid(),
        role: "assistant",
        content: data.answer,
        citations: data.citations || [],
        intent: data.intent,
        structured: data.structured,
        quick_replies: data.quick_replies || [],
        latency_ms: data.latency_ms,
        run_id: data.run_id,
        timestamp: Date.now(),
      };
      setMessages((cur) => [...cur, botMsg]);
    } catch (e: any) {
      push({ kind: "error", title: "Couldn't reach advisor — try again" });
    } finally {
      setLoading(false);
    }
  }

  function resetChat() {
    setMessages([]);
    localStorage.removeItem(LS_MSGS);
  }

  return (
    <div className="mx-auto flex h-[calc(100vh-64px-1px)] max-w-4xl flex-col px-0 md:px-6 md:py-4">
      <div className="flex flex-1 flex-col overflow-hidden md:rounded-2xl md:border md:border-emerald-100 md:bg-white md:shadow-sm">
        {/* Top bar */}
        <div className="flex items-center gap-3 border-b border-emerald-100 bg-white px-4 py-3">
          <div className="relative">
            <div className="grid h-9 w-9 place-items-center rounded-full bg-kisan-700 text-white">
              <Leaf className="h-4 w-4" />
            </div>
            <span className="absolute -bottom-0.5 -right-0.5 h-2.5 w-2.5 rounded-full border-2 border-white bg-emerald-500" />
          </div>
          <div className="leading-tight">
            <div className="font-semibold text-slate-900">KisanMitra</div>
            <div className="flex items-center gap-1 text-[11px] text-emerald-600">
              <span className="inline-block h-1.5 w-1.5 animate-pulseDot rounded-full bg-emerald-500" />
              online · grounded RAG
            </div>
          </div>
          <div className="ml-auto flex items-center gap-2">
            <LanguagePill value={lang} onChange={setLang} />
            <button
              onClick={resetChat}
              className="grid h-8 w-8 place-items-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              aria-label="Reset chat"
              title="Reset chat"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Message list */}
        <div
          ref={scrollRef}
          className="relative flex-1 space-y-3 overflow-y-auto bg-emerald-50/30 px-4 py-5 md:px-8"
        >
          {messages.length === 0 && (
            <EmptyState lang={lang} onPick={(q) => send(q)} />
          )}
          {messages.map((m) => (
            <MessageBubble
              key={m.id}
              m={m}
              onOpenCitation={(c, idx) => {
                setCit({ c, idx });
                setSheetOpen(true);
              }}
              onQuickReply={(t) => send(t)}
            />
          ))}
          {loading && (
            <div className="flex items-center gap-2">
              <div className="grid h-8 w-8 place-items-center rounded-full bg-kisan-700 text-white">
                <Leaf className="h-4 w-4" />
              </div>
              <div className="rounded-2xl rounded-bl-sm bg-white px-4 py-3 chat-shadow">
                <div className="typing">
                  <span /><span /><span />
                </div>
                <div className="mt-1 text-[10px] text-slate-400">{STRINGS[lang].typing}…</div>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div className="relative border-t border-emerald-100 bg-white px-3 py-3">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              send(input);
            }}
            className="flex items-center gap-2"
          >
            <VoiceRecorder
              language={lang}
              onTranscript={(t) => send(t)}
            />
            <input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={STRINGS[lang].placeholder}
              className="flex-1 rounded-full border border-slate-200 bg-emerald-50/40 px-4 py-2.5 text-sm outline-none transition focus:border-kisan-400 focus:bg-white"
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-kisan-700 text-white shadow-md transition hover:bg-kisan-800 disabled:opacity-50"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 px-1 text-[10px] text-slate-400">
            <span>
              Grounded RAG · <Link className="hover:text-kisan-700" href="/metrics">live metrics</Link>
            </span>
            <span>
              Tip: try "mandi price of soybean" or "PM-Kisan eligibility"
            </span>
          </div>
        </div>
      </div>

      <SourceSheet
        open={sheetOpen}
        citation={cit?.c ?? null}
        citIdx={cit?.idx ?? 0}
        onClose={() => setSheetOpen(false)}
      />
    </div>
  );
}

function EmptyState({ lang, onPick }: { lang: Lang; onPick: (q: string) => void }) {
  const prompts = PROMPTS[lang] || PROMPTS.en;
  return (
    <div className="mx-auto max-w-lg py-6 text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-kisan-700 text-white shadow-md">
        <Sparkles className="h-6 w-6" />
      </div>
      <h2 className="mt-4 text-xl font-bold text-slate-900">
        नमस्ते! मैं आपका कृषि मित्र हूँ।
      </h2>
      <p className="mt-2 text-sm text-slate-600">
        Ask me anything about crops, schemes, weather, or mandi prices — in any of 5 languages.
        Every answer is grounded in verified sources.
      </p>
      <div className="mt-6 grid grid-cols-1 gap-2 sm:grid-cols-2">
        {prompts.map((p) => (
          <button
            key={p.title}
            onClick={() => onPick(p.q)}
            className="group rounded-xl border border-emerald-100 bg-white p-3 text-left shadow-sm transition hover:border-kisan-300 hover:shadow-md"
          >
            <div className="text-[11px] font-semibold uppercase tracking-wider text-kisan-700">
              {p.title}
            </div>
            <div className="mt-1 text-sm text-slate-700 font-deva">{p.q}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
