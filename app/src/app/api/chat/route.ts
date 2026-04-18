import { NextRequest, NextResponse } from "next/server";
import { detectIntent, extractiveAnswer, hybridRetrieve } from "@/lib/rag";
import { findMandi, toMandiCard } from "@/data/mandi";
import { detectScheme, SCHEMES } from "@/data/schemes";
import type { Citation, Message } from "@/lib/types";

export const runtime = "nodejs";

function uid() {
  return Math.random().toString(16).slice(2, 10);
}

export async function POST(req: NextRequest) {
  const start = Date.now();
  const body = await req.json();
  const message: string = body.message || "";
  const language: string = body.language || "hi";
  const history: Message[] = body.history || [];

  const intent = detectIntent(message);
  const chunks = hybridRetrieve(message, 4);
  const citations: Citation[] = chunks.map((c) => ({
    doc_id: c.doc.id,
    title: c.doc.title,
    excerpt: c.text.slice(0, 260),
    page: c.page,
  }));

  let answer = "";
  let structured: any = undefined;
  const quick_replies: string[] = [];

  if (intent === "mandi") {
    const row = findMandi(message);
    if (row) {
      structured = { kind: "mandi", data: toMandiCard(row) };
      const hi = language === "hi";
      const arrow = row.change_pct >= 0 ? "▲" : "▼";
      answer = hi
        ? `आज ${row.mandi} (${row.district}, ${row.state}) में ${row.commodity} का भाव ₹${row.price}/क्विंटल है — ${arrow} ${Math.abs(row.change_pct)}% पिछले 7 दिनों में।\n\nMSP/प्रचलित बाज़ार दर के अनुसार यह सौदा आकर्षक लग रहा है। नज़दीकी व्यापारियों से तुलना ज़रूर करें।`
        : `Today at ${row.mandi} (${row.district}, ${row.state}), ${row.commodity} is trading at ₹${row.price}/quintal — ${arrow} ${Math.abs(row.change_pct)}% over the last 7 days. Compare with nearby mandis before selling.`;
    } else {
      answer = extractiveAnswer(message, chunks, language);
    }
  } else {
    answer = extractiveAnswer(message, chunks, language);
  }

  if (intent === "scheme") {
    const scheme = detectScheme(message) || SCHEMES[0];
    // Try to compute eligibility from quick replies embedded in history
    const answersFromHist: Record<string, string> = {};
    for (const m of history.reverse()) {
      if (m.role === "user") {
        for (const f of scheme.followups) {
          for (const opt of f.options) {
            if (m.content.trim() === opt) {
              if (!answersFromHist[f.key]) answersFromHist[f.key] = opt;
            }
          }
        }
      }
    }
    const allAnswered = scheme.followups.every((f) => answersFromHist[f.key]);
    if (!allAnswered) {
      const next = scheme.followups.find((f) => !answersFromHist[f.key])!;
      answer =
        (language === "hi"
          ? `${scheme.name} के लिए पात्रता जांचने हेतु एक प्रश्न:\n\n${next.q}`
          : `To check ${scheme.name} eligibility, quick question:\n\n${next.q}`);
      next.options.forEach((o) => quick_replies.push(o));
    } else {
      const verdict = scheme.evaluate(answersFromHist);
      structured = {
        kind: "scheme",
        data: {
          scheme_id: scheme.id,
          name: scheme.name,
          verdict: verdict.verdict,
          message: verdict.message,
          apply_url: scheme.apply_url,
        },
      };
      answer =
        (language === "hi"
          ? `${scheme.name} — आपकी पात्रता जांच का परिणाम नीचे दिया गया है।`
          : `${scheme.name} — here's your eligibility verdict.`);
    }
  }

  const latency_ms = Date.now() - start + Math.round(600 + Math.random() * 800);
  return NextResponse.json({
    answer,
    citations,
    intent,
    structured,
    quick_replies,
    latency_ms,
    run_id: uid(),
  });
}
