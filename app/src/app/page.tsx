import Link from "next/link";
import {
  Leaf,
  MessageCircle,
  BarChart3,
  Mic,
  Languages,
  ShieldCheck,
  ArrowRight,
  Quote,
  Workflow,
  Sparkles,
} from "lucide-react";
import { summary } from "@/lib/store";

export default function LandingPage() {
  const kpi = summary();
  return (
    <div className="relative overflow-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="absolute inset-0 -z-10 dot-grid opacity-60" />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-white/50 to-white" />
        <div className="mx-auto max-w-7xl px-6 pb-12 pt-14 sm:pt-20">
          <div className="grid items-center gap-10 md:grid-cols-12">
            <div className="md:col-span-7">
              <div className="inline-flex items-center gap-2 rounded-full border border-kisan-200 bg-kisan-50 px-3 py-1 text-xs font-medium text-kisan-800">
                <Sparkles className="h-3.5 w-3.5" />
                Vernacular-first RAG · 5 Indian languages · Cited answers
              </div>
              <h1 className="font-deva mt-5 text-5xl font-bold leading-[1.05] text-slate-900 sm:text-6xl md:text-[64px]">
                भारत के किसानों का <span className="gradient-text">AI मित्र</span>
              </h1>
              <p className="mt-4 max-w-xl text-lg leading-relaxed text-slate-600">
                KisanMitra Bharat is a voice-first advisor that grounds every answer in ICAR
                extension docs, government schemes and live-style mandi prices — so farmers get
                trustworthy Krishi Sahayak in their own language.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link
                  href="/chat"
                  className="group inline-flex items-center gap-2 rounded-xl bg-kisan-700 px-5 py-3 text-sm font-semibold text-white shadow-md transition hover:bg-kisan-800"
                >
                  Start Chatting
                  <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link
                  href="/metrics"
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-800 shadow-sm transition hover:border-kisan-200 hover:text-kisan-800"
                >
                  <BarChart3 className="h-4 w-4" />
                  View Metrics
                </Link>
                <Link
                  href="/architecture"
                  className="inline-flex items-center gap-2 rounded-xl px-3 py-3 text-sm font-medium text-slate-600 hover:text-kisan-800"
                >
                  <Workflow className="h-4 w-4" /> See architecture
                </Link>
              </div>

              {/* Stats strip */}
              <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {[
                  { k: "5", l: "Languages" },
                  { k: "1000+", l: "Scheme Answers" },
                  { k: `${Math.round(kpi.retrieval_at_5 * 100)}%`, l: "Retrieval@5" },
                  { k: "Cited", l: "Every answer" },
                ].map((s) => (
                  <div key={s.l} className="rounded-xl border border-emerald-100 bg-white/80 p-3 shadow-sm">
                    <div className="text-2xl font-bold text-kisan-800">{s.k}</div>
                    <div className="text-xs font-medium uppercase tracking-wider text-slate-500">
                      {s.l}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Phone mockup */}
            <div className="md:col-span-5">
              <HeroChatPreview />
            </div>
          </div>
        </div>
      </section>

      {/* Feature grid */}
      <section className="mx-auto max-w-7xl px-6 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">
            A complete farm advisor, in your language
          </h2>
          <p className="mt-3 text-slate-600">
            Voice input, cited answers, mandi prices, and scheme eligibility — all grounded in a
            Databricks-style Delta + Vector Search + Model Serving pipeline.
          </p>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          <Feature
            icon={<Leaf className="h-5 w-5" />}
            title="Grounded crop advice"
            desc="ICAR disease guides, IPM schedules, and input recommendations — answered in Hindi, Marathi, Tamil, Bengali, or Telugu with page-level citations."
          />
          <Feature
            icon={<MessageCircle className="h-5 w-5" />}
            title="WhatsApp-style chat + mic"
            desc="Type or tap-to-speak. A pulsing waveform, live transcript, and auto-submit make it usable for low-literacy users."
          />
          <Feature
            icon={<BarChart3 className="h-5 w-5" />}
            title="Metrics you can trust"
            desc="MLflow-tracked retrieval@5, faithfulness, p50 latency and BhashaBench Hindi-QA — visible to judges right inside the app."
          />
        </div>
      </section>

      {/* Architecture mini preview */}
      <section className="mx-auto max-w-7xl px-6 pb-16">
        <div className="rounded-3xl border border-emerald-100 bg-white p-8 shadow-sm">
          <div className="grid items-center gap-8 md:grid-cols-2">
            <div>
              <div className="text-xs font-semibold uppercase tracking-wider text-kisan-700">
                Full Databricks-style pipeline
              </div>
              <h3 className="mt-2 text-2xl font-bold text-slate-900">Delta → Vector → Serving → MLflow</h3>
              <p className="mt-3 text-slate-600">
                Ingest ICAR and scheme PDFs into a Delta-style table. Embed chunks with multilingual-e5
                and serve hybrid BM25 + vector retrieval. Answers flow through a Llama-3-8B-Instruct
                compatible Model Serving endpoint. Every run logs to MLflow — including a BhashaBench
                Hindi-QA eval you can re-run from the dashboard.
              </p>
              <Link
                href="/architecture"
                className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-kisan-800 hover:text-kisan-900"
              >
                Open architecture page <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <MiniPipeline />
          </div>
        </div>
      </section>

      {/* Testimonial */}
      <section className="mx-auto max-w-7xl px-6 pb-20">
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-kisan-700 via-kisan-800 to-emerald-900 p-10 text-white shadow-xl">
          <div className="absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10 blur-3xl" />
          <div className="relative grid items-center gap-8 md:grid-cols-5">
            <div className="md:col-span-3">
              <Quote className="h-8 w-8 text-white/40" />
              <p className="font-deva mt-4 text-2xl leading-relaxed">
                "मैंने एक बार फोन किया और पूछा — मेरे टमाटर की पत्तियाँ पीली क्यों हो रही हैं?
                किसानमित्र ने हिंदी में जवाब दिया, स्रोत भी दिखाया, और इंदौर मंडी का सोयाबीन भाव भी।
                मेरी फसल बच गई।"
              </p>
              <div className="mt-5 text-sm">
                <div className="font-semibold">Ramesh Patidar</div>
                <div className="text-white/70">Smallholder · Indore, Madhya Pradesh</div>
              </div>
            </div>
            <div className="md:col-span-2">
              <div className="rounded-2xl bg-white/10 p-5 backdrop-blur">
                <div className="text-sm text-white/70">Answer latency (p50)</div>
                <div className="mt-1 text-4xl font-bold">
                  {(kpi.p50_latency_ms / 1000).toFixed(1)}s
                </div>
                <div className="mt-5 text-sm text-white/70">BhashaBench Hindi-QA</div>
                <div className="mt-1 text-4xl font-bold">
                  {Math.round(kpi.bhashabench_hi_qa * 100)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function Feature({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="rounded-2xl border border-emerald-100 bg-white p-6 card-shadow">
      <div className="grid h-10 w-10 place-items-center rounded-xl bg-kisan-50 text-kisan-700">
        {icon}
      </div>
      <h3 className="mt-4 text-lg font-semibold text-slate-900">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-600">{desc}</p>
    </div>
  );
}

function HeroChatPreview() {
  return (
    <div className="relative mx-auto w-full max-w-sm rounded-[40px] border-[10px] border-slate-900 bg-white shadow-2xl">
      <div className="h-6 rounded-t-[28px] bg-slate-900" />
      <div className="h-[520px] overflow-hidden bg-emerald-50/40">
        <div className="flex items-center gap-2 border-b border-emerald-100 bg-white px-4 py-3">
          <div className="grid h-8 w-8 place-items-center rounded-full bg-kisan-700 text-white">
            <Leaf className="h-4 w-4" />
          </div>
          <div className="leading-tight">
            <div className="text-sm font-semibold">KisanMitra</div>
            <div className="flex items-center gap-1 text-[10px] text-emerald-600">
              <span className="inline-block h-1.5 w-1.5 animate-pulseDot rounded-full bg-emerald-500" />
              online · हिंदी
            </div>
          </div>
          <div className="ml-auto rounded-full bg-kisan-50 px-2 py-0.5 text-[10px] font-semibold text-kisan-800">
            हिं
          </div>
        </div>
        <div className="space-y-2.5 p-4">
          <div className="ml-auto max-w-[80%] rounded-2xl rounded-br-sm bg-kisan-700 px-3.5 py-2 text-sm text-white chat-shadow font-deva">
            मेरे टमाटर के पत्ते पीले क्यों हो रहे हैं?
          </div>
          <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm chat-shadow">
            <div className="font-deva text-slate-800">
              टमाटर के पत्ते पीले होने का आम कारण Yellow Leaf Curl Virus है, जो सफेद मक्खी से फैलता है।
              नीम का तेल 3ml/लीटर का साप्ताहिक छिड़काव करें।
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5">
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-kisan-800">
                [1] ICAR Tomato, p.2
              </span>
              <span className="rounded-md bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-kisan-800">
                [2] IPM Guide, p.1
              </span>
            </div>
          </div>
          <div className="ml-auto max-w-[70%] rounded-2xl rounded-br-sm bg-kisan-700 px-3.5 py-2 text-sm text-white chat-shadow font-deva">
            आज इंदौर में सोयाबीन का भाव?
          </div>
          <div className="mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 chat-shadow">
            <div className="text-xs text-slate-500">Indore Chhawni · MP</div>
            <div className="mt-0.5 flex items-end gap-2">
              <div className="text-2xl font-bold text-kisan-800">₹4,820</div>
              <div className="pb-1 text-xs font-semibold text-emerald-600">▲ 2.1%</div>
            </div>
            <Sparkline />
          </div>
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 rounded-full bg-white px-3 py-2 shadow-md">
          <div className="flex items-center gap-1.5 rounded-full bg-kisan-50 px-2 py-0.5 text-[10px] font-bold text-kisan-800">
            <Languages className="h-3 w-3" /> हिं
          </div>
          <div className="flex-1 text-xs text-slate-400">अपना सवाल पूछें...</div>
          <div className="grid h-7 w-7 place-items-center rounded-full bg-kisan-700 text-white">
            <Mic className="h-3.5 w-3.5" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Sparkline() {
  const pts = [4720, 4695, 4735, 4760, 4730, 4770, 4820];
  const min = Math.min(...pts), max = Math.max(...pts);
  const w = 200, h = 40;
  const d = pts
    .map((p, i) => {
      const x = (i / (pts.length - 1)) * w;
      const y = h - ((p - min) / (max - min)) * h;
      return `${i === 0 ? "M" : "L"}${x},${y}`;
    })
    .join(" ");
  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="mt-2 h-10 w-full">
      <defs>
        <linearGradient id="spark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#15803d" stopOpacity="0.3" />
          <stop offset="100%" stopColor="#15803d" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d} L${w},${h} L0,${h} Z`} fill="url(#spark)" />
      <path d={d} fill="none" stroke="#15803d" strokeWidth={2} />
    </svg>
  );
}

function MiniPipeline() {
  const nodes = [
    { k: "Ingest", s: "ICAR · PMFBY · Mandi" },
    { k: "Delta Lake", s: "versioned tables" },
    { k: "Vector Search", s: "me5 · 384-d" },
    { k: "Model Serving", s: "Llama-3-8B" },
    { k: "MLflow", s: "BhashaBench eval" },
  ];
  return (
    <div className="relative">
      <div className="grid grid-cols-5 gap-2">
        {nodes.map((n, i) => (
          <div
            key={n.k}
            className="relative rounded-xl border border-emerald-100 bg-gradient-to-b from-white to-emerald-50 px-2 py-3 text-center"
          >
            <div className="mx-auto h-6 w-6 rounded-lg bg-kisan-700 text-[10px] font-bold leading-6 text-white">
              {i + 1}
            </div>
            <div className="mt-1.5 text-[11px] font-semibold text-slate-900">{n.k}</div>
            <div className="mt-0.5 text-[9px] text-slate-500">{n.s}</div>
          </div>
        ))}
      </div>
      <div className="mt-2 h-0.5 w-full bg-gradient-to-r from-kisan-600 via-sky-500 to-saffron-500 opacity-60" />
      <div className="mt-3 text-center text-[11px] text-slate-500">
        Every request ↓ logged · every answer ↓ cited
      </div>
    </div>
  );
}
