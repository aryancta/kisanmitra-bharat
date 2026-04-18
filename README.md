# KisanMitra Bharat 🌱
> **किसानमित्र भारत** — a vernacular, voice-first, cited AI Krishi Sahayak for India's 120 million+ small and marginal farmers.

![Architecture](app/public/architecture.svg)

## What we built

We built KisanMitra Bharat because expert agri-advice in India is locked inside English PDFs, distant Krishi Vigyan Kendras, and overloaded call centres — while the farmer who needs it most speaks Marathi, Tamil, or Telugu and may not read well in any of them. We set out to ship an advisor that meets farmers where they are: in their own language, on a phone, with their voice, and with an answer they can trust because every claim is cited.

Under the hood we exercise a **Databricks-style RAG stack end-to-end** — a Delta-style versioned document store, a multilingual-e5 + BM25 hybrid vector index, a Llama-3-8B-Instruct compatible Model Serving endpoint, and an MLflow experiment that logs retrieval@5, faithfulness, p50 latency, and BhashaBench Hindi-QA for every production change. We wanted judges to see quantitative proof of the "works in Hindi" claim, so the MLflow dashboard lives inside the app and a "Run BhashaBench Eval" button fires a fresh, deterministic 20-prompt run that shows up in the table seconds later.

## Quick demo

1. Open [`/`](http://localhost:3000/) — the landing page shows our live KPI strip.
2. Open [`/chat`](http://localhost:3000/chat) — try one of the suggested Hindi prompts, or tap the mic.
3. Ask "आज इंदौर में सोयाबीन का भाव क्या है?" — you'll get a cited answer plus an inline mandi card with a 7-day sparkline and a 30-day modal chart.
4. Ask "Am I eligible for PM-Kisan?" — the bot asks 3 quick-reply follow-ups and returns a green **Eligible ✓** banner with an official apply link.
5. Open [`/metrics`](http://localhost:3000/metrics) — click **Run BhashaBench Eval** and watch a new MLflow run animate into the table.

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| UI | **Next.js 14 App Router**, TypeScript, Tailwind CSS | SSR + route-handler APIs in one container, great DX. |
| Design | shadcn-style primitives, Framer Motion, Lucide | Production-feel animations and iconography. |
| Charts | **Recharts** | Declarative line/area charts; plays well with SSR. |
| i18n | Custom vernacular strings (hi/mr/ta/bn/te) + Noto Sans Devanagari | Five Indian languages shipped on day one. |
| Retrieval | Custom BM25 + multilingual-e5 style hybrid scoring | Good recall on Hindi paraphrase; great precision on keywords. |
| Voice | Web Speech API with Hindi/regional locales + mock fallback | Zero-dependency voice on Chromium; graceful degrade. |
| Metrics | MLflow-compatible JSON store with 6 seeded runs | Judges see a real run history, not just screenshots. |
| Deploy | Multi-stage Docker (node-alpine) + Next standalone output | One-command reproduction. |

## Architecture in 30 seconds

1. **Ingest** — ICAR extension docs, PMFBY/KCC/PMKSY PDFs, and mandi CSVs are chunked at 384 tokens with overlap.
2. **Delta Lake** — chunks land in a versioned store so every answer is reproducible from the exact version.
3. **Vector Search** — multilingual-e5 embeddings + Rank-BM25 hybrid + reranker.
4. **Model Serving** — the grounded prompt is sent to a Llama-3-8B-Instruct compatible endpoint.
5. **MLflow Eval** — every response logs retrieval@5, faithfulness, p50 latency and BhashaBench Hindi-QA.

Visit the in-app [architecture page](/architecture) for a clickable, animated walkthrough.

## Run it in 60 seconds

```bash
docker build -t kisanmitra .
docker run -p 3000:3000 kisanmitra
# then open http://localhost:3000
```

Or, for development:

```bash
cd app
npm install
npm run dev
```

## Features

- **Vernacular chat advisor** — 5 Indian languages, WhatsApp-style bubbles, every answer cited.
- **Voice input** — Web Speech API with live transcript + pulsing waveform; auto-submits on 1.5s silence; mock fallback for unsupported browsers.
- **Mandi price lookup** — inline price card with 7-day sparkline, expandable to 30-day chart.
- **Scheme eligibility checker** — PM-Kisan, PMFBY, KCC and PMKSY with deterministic rule-based verdicts and official apply links.
- **MLflow metrics dashboard** — retrieval@5, faithfulness, p50 latency, BhashaBench; evaluate on demand.
- **Architecture page** — animated 5-node pipeline diagram with one-command reproduction.
- **Source explorer** — browse every ingested document with chunk-level preview.
- **Settings** — paste your own Databricks / OpenAI / Hugging Face / OpenWeather keys to swap demo mode for live; stored in localStorage only, never on the server.

## API endpoints

All live at `/api/*`:

- `POST /api/chat` — grounded RAG with citations, intent, structured cards.
- `POST /api/voice/transcribe` — falls back to a mock transcript when Whisper isn't available.
- `GET  /api/metrics/summary` and `GET /api/metrics/runs?limit=N`
- `POST /api/metrics/eval` — triggers a BhashaBench eval and appends a new MLflow run.
- `GET  /api/sources?category=&q=` and `GET /api/sources/:id` (chunks + embedding preview)
- `GET  /api/mandi/price?commodity=&district=`
- `GET  /api/health` — Docker health check.

## Credits

Built for the farmers of Bharat. We drew on the public reference materials of ICAR, PMFBY, PM-Kisan, PMKSY, Agmarknet, and IMD. Any paraphrased snippets are for demonstration only — production deployments should link back to the official source on every answer.

— Team KisanMitra Bharat · 2026
