"use client";

import { useEffect, useMemo, useState } from "react";
import { Search, FileText, X, ExternalLink, BookOpen, Leaf, Cloud, CircleDollarSign, Scroll, Layers } from "lucide-react";
import { AnimatePresence, motion } from "framer-motion";
import type { Doc } from "@/lib/types";

const CATS = [
  { id: "all", label: "All sources", icon: Layers },
  { id: "schemes", label: "Schemes", icon: Scroll },
  { id: "crops", label: "Crops & diseases", icon: Leaf },
  { id: "weather", label: "Weather", icon: Cloud },
  { id: "mandi", label: "Mandi prices", icon: CircleDollarSign },
] as const;

interface ChunkT {
  id: string;
  text: string;
  page: number;
  embedding_preview: number[];
  token_count: number;
}

export default function SourcesPage() {
  const [cat, setCat] = useState<string>("all");
  const [q, setQ] = useState("");
  const [docs, setDocs] = useState<Doc[]>([]);
  const [loading, setLoading] = useState(true);
  const [openDoc, setOpenDoc] = useState<string | null>(null);
  const [docDetail, setDocDetail] = useState<{ id: string; title: string; chunks: ChunkT[] } | null>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    setLoading(true);
    const url = `/api/sources?category=${cat}&q=${encodeURIComponent(q)}`;
    fetch(url, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setDocs(d.docs || []))
      .finally(() => setLoading(false));
  }, [cat, q]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const doc = params.get("doc");
    if (doc) setOpenDoc(doc);
  }, []);

  useEffect(() => {
    if (!openDoc) {
      setDocDetail(null);
      return;
    }
    setLoadingDetail(true);
    fetch(`/api/sources/${openDoc}`, { cache: "no-store" })
      .then((r) => r.json())
      .then((d) => setDocDetail(d))
      .finally(() => setLoadingDetail(false));
  }, [openDoc]);

  const filtered = useMemo(() => docs, [docs]);

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
          Knowledge base
        </div>
        <h1 className="mt-1 text-3xl font-bold text-slate-900 sm:text-4xl">
          Source explorer
        </h1>
        <p className="mt-2 max-w-2xl text-slate-600">
          Every ingested document is browsable here. Answer citations link directly to the underlying
          chunk — full transparency, no black-box.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        {/* Sidebar */}
        <aside className="lg:col-span-3">
          <div className="rounded-2xl border border-emerald-100 bg-white p-3 shadow-sm">
            <div className="px-2 pb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">
              Categories
            </div>
            <nav className="space-y-1">
              {CATS.map((c) => {
                const Icon = c.icon;
                const active = cat === c.id;
                return (
                  <button
                    key={c.id}
                    onClick={() => setCat(c.id)}
                    className={`flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                      active ? "bg-kisan-50 text-kisan-800" : "text-slate-600 hover:bg-slate-50"
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    {c.label}
                  </button>
                );
              })}
            </nav>
          </div>
          <div className="mt-4 rounded-2xl border border-emerald-100 bg-emerald-50/40 p-4 text-xs text-slate-600">
            <div className="font-semibold text-kisan-800">Ingestion summary</div>
            <div className="mt-2">
              {docs.length} docs · {docs.reduce((a, d) => a + d.chunk_count, 0)} chunks · 6 languages
            </div>
          </div>
        </aside>

        {/* Main grid */}
        <div className="lg:col-span-9">
          <div className="mb-4 flex items-center gap-2 rounded-xl border border-emerald-100 bg-white px-3 py-2 shadow-sm focus-within:border-kisan-300">
            <Search className="h-4 w-4 text-slate-400" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search documents…"
              className="flex-1 bg-transparent text-sm outline-none"
            />
            {q && (
              <button
                onClick={() => setQ("")}
                className="grid h-6 w-6 place-items-center rounded-full text-slate-400 hover:bg-slate-100"
              >
                <X className="h-3 w-3" />
              </button>
            )}
          </div>

          {loading ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className="h-32 animate-pulse rounded-2xl bg-emerald-50" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-emerald-200 bg-white p-10 text-center text-slate-500">
              No documents match "{q}".
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              {filtered.map((d) => (
                <DocCard key={d.id} d={d} onOpen={() => setOpenDoc(d.id)} />
              ))}
            </div>
          )}
        </div>
      </div>

      <AnimatePresence>
        {openDoc && (
          <DocReader
            loading={loadingDetail}
            detail={docDetail}
            highlight={q}
            onClose={() => setOpenDoc(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function DocCard({ d, onOpen }: { d: Doc; onOpen: () => void }) {
  const langLabel: Record<string, string> = {
    hi: "हिंदी", en: "English", mr: "मराठी", ta: "தமிழ்", bn: "বাংলা", te: "తెలుగు",
  };
  const catColor = {
    schemes: "bg-amber-50 text-amber-800 border-amber-200",
    crops: "bg-emerald-50 text-kisan-800 border-emerald-200",
    weather: "bg-sky-50 text-sky-800 border-sky-200",
    mandi: "bg-orange-50 text-orange-800 border-orange-200",
    general: "bg-slate-50 text-slate-700 border-slate-200",
  }[d.category];
  return (
    <button
      onClick={onOpen}
      className="group text-left rounded-2xl border border-emerald-100 bg-white p-4 shadow-sm transition hover:border-kisan-300 hover:shadow-md"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-kisan-50 text-kisan-700">
            <FileText className="h-4 w-4" />
          </div>
          <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${catColor}`}>
            {d.category}
          </span>
        </div>
        <span className="rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[10px] font-semibold text-slate-600">
          {langLabel[d.language] || d.language}
        </span>
      </div>
      <div className="mt-3 text-sm font-semibold text-slate-900 line-clamp-2">
        {d.title}
      </div>
      <div className="mt-1.5 line-clamp-2 text-xs text-slate-600 font-deva">
        {d.preview}
      </div>
      <div className="mt-3 flex items-center justify-between text-[11px] text-slate-500">
        <span>{d.chunk_count} chunks</span>
        <span className="inline-flex items-center gap-1 text-kisan-700 opacity-0 transition group-hover:opacity-100">
          Open <BookOpen className="h-3 w-3" />
        </span>
      </div>
    </button>
  );
}

function DocReader({
  loading,
  detail,
  highlight,
  onClose,
}: {
  loading: boolean;
  detail: { id: string; title: string; chunks: ChunkT[] } | null;
  highlight: string;
  onClose: () => void;
}) {
  return (
    <>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        className="fixed inset-0 z-40 bg-slate-900/50"
      />
      <motion.div
        initial={{ opacity: 0, y: 40, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 20, scale: 0.97 }}
        className="fixed inset-4 z-50 mx-auto flex max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl md:inset-10"
      >
        <div className="flex items-center justify-between border-b border-emerald-100 bg-white px-5 py-3">
          <div className="flex items-center gap-2">
            <div className="grid h-8 w-8 place-items-center rounded-lg bg-kisan-50 text-kisan-700">
              <BookOpen className="h-4 w-4" />
            </div>
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-kisan-700">
                Document
              </div>
              <div className="text-sm font-semibold text-slate-900">
                {loading ? "Loading…" : detail?.title}
              </div>
            </div>
          </div>
          <button
            onClick={onClose}
            className="grid h-8 w-8 place-items-center rounded-full hover:bg-slate-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto bg-emerald-50/30 p-5">
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => (
                <div key={i} className="h-24 animate-pulse rounded-xl bg-emerald-100/40" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {detail?.chunks.map((c) => (
                <div key={c.id} className="rounded-xl border border-emerald-100 bg-white p-4 shadow-sm">
                  <div className="flex items-center justify-between">
                    <div className="text-[11px] font-semibold uppercase tracking-wider text-kisan-700">
                      Chunk · page {c.page}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      tokens: {c.token_count} · embedding preview:
                      <span className="ml-1 font-mono text-[10px] text-slate-500">
                        [{c.embedding_preview.slice(0, 4).join(", ")}…]
                      </span>
                    </div>
                  </div>
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-800 font-deva">
                    {highlightText(c.text, highlight)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
        {detail && (
          <div className="flex items-center justify-between border-t border-emerald-100 bg-white px-5 py-3">
            <div className="text-xs text-slate-500">doc_id · <span className="font-mono">{detail.id}</span></div>
            <a
              href={`/api/sources/${detail.id}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 text-xs font-semibold text-kisan-800 hover:text-kisan-900"
            >
              Raw JSON <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        )}
      </motion.div>
    </>
  );
}

function highlightText(text: string, q: string) {
  if (!q.trim()) return text;
  const re = new RegExp(`(${q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")})`, "gi");
  const parts = text.split(re);
  return parts.map((p, i) =>
    re.test(p) ? (
      <mark key={i} className="rounded bg-yellow-200/80 px-0.5">
        {p}
      </mark>
    ) : (
      <span key={i}>{p}</span>
    )
  );
}
