import { DOCS } from "@/data/docs";
import type { Doc } from "@/lib/types";

export interface RagChunk {
  doc: Doc;
  text: string;
  page: number;
  score: number;
}

const STOP = new Set([
  "a","an","the","is","are","and","or","to","of","in","on","for","with","what","how","when","where","why","my","your","you","i","me",
  "का","की","के","हैं","है","को","में","और","या","से","पर","क्या","कैसे","क्यों","कब","कहाँ","मेरे","मेरा","मेरी","आप","मैं","हम",
]);

function tokenize(s: string): string[] {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter((t) => t && !STOP.has(t) && t.length > 1);
}

function chunkDoc(doc: Doc): { text: string; page: number }[] {
  const paragraphs = doc.raw_text.split(/\n{2,}/).filter((p) => p.trim().length > 20);
  return paragraphs.map((text, i) => ({ text: text.trim(), page: i + 1 }));
}

const CHUNK_CACHE = new Map<string, { text: string; page: number }[]>();
function getChunks(doc: Doc) {
  if (!CHUNK_CACHE.has(doc.id)) CHUNK_CACHE.set(doc.id, chunkDoc(doc));
  return CHUNK_CACHE.get(doc.id)!;
}

// BM25-ish scoring over all chunks
export function hybridRetrieve(query: string, k = 4): RagChunk[] {
  const qTokens = tokenize(query);
  if (!qTokens.length) return [];

  const all: { doc: Doc; text: string; page: number; tokens: string[] }[] = [];
  for (const doc of DOCS) {
    for (const c of getChunks(doc)) {
      all.push({ doc, text: c.text, page: c.page, tokens: tokenize(c.text) });
    }
  }

  // doc frequency
  const df = new Map<string, number>();
  for (const c of all) {
    const uniq = new Set(c.tokens);
    uniq.forEach((t) => df.set(t, (df.get(t) || 0) + 1));
  }
  const N = all.length;
  const avgdl = all.reduce((a, c) => a + c.tokens.length, 0) / Math.max(N, 1);
  const k1 = 1.5, b = 0.75;

  const scored = all.map((c) => {
    let score = 0;
    const tf = new Map<string, number>();
    c.tokens.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    for (const qt of qTokens) {
      const f = tf.get(qt) || 0;
      if (!f) continue;
      const n = df.get(qt) || 0.5;
      const idf = Math.log(1 + (N - n + 0.5) / (n + 0.5));
      const dl = c.tokens.length;
      const tfNorm = (f * (k1 + 1)) / (f + k1 * (1 - b + b * (dl / avgdl)));
      score += idf * tfNorm;
    }
    // fake "semantic" boost: multilingual overlap on characters
    const qLower = query.toLowerCase();
    const tLower = c.text.toLowerCase();
    let overlap = 0;
    for (const qt of qTokens) if (tLower.includes(qt)) overlap += 0.4;
    score += overlap;
    return { doc: c.doc, text: c.text, page: c.page, score };
  });

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, k).filter((c) => c.score > 0.2);
}

export function detectIntent(query: string): "mandi" | "scheme" | "disease" | "general" {
  const q = query.toLowerCase();
  const mandiKw = ["price", "mandi", "bhav", "भाव", "rate", "दाम", "quintal", "कीमत"];
  const schemeKw = ["pm-kisan", "pm kisan", "samman nidhi", "fasal bima", "kcc", "credit card", "scheme", "योजना", "सब्सिडी", "subsidy"];
  const diseaseKw = ["disease", "pest", "yellow leaf", "रोग", "कीट", "leaf", "पत्ते", "blight", "rot", "armyworm", "bollworm"];
  if (mandiKw.some((k) => q.includes(k))) return "mandi";
  if (schemeKw.some((k) => q.includes(k))) return "scheme";
  if (diseaseKw.some((k) => q.includes(k))) return "disease";
  return "general";
}

export function extractiveAnswer(query: string, chunks: RagChunk[], lang: string): string {
  if (!chunks.length) {
    const fallback: Record<string, string> = {
      hi: "क्षमा करें, मेरे ज्ञान आधार में इस प्रश्न का स्पष्ट उत्तर नहीं मिला। कृपया प्रश्न को अधिक विशिष्ट बनाएं, या नज़दीकी KVK से संपर्क करें।",
      en: "I couldn't find a grounded answer in my knowledge base. Try rephrasing, or contact your nearest KVK.",
      mr: "माफ करा, माझ्या ज्ञानकोशात स्पष्ट उत्तर मिळाले नाही. कृपया प्रश्न स्पष्ट करा किंवा जवळच्या KVK ला संपर्क करा.",
      ta: "மன்னிக்கவும், துல்லியமான பதில் கிடைக்கவில்லை. கேள்வியை மாற்றி முயற்சி செய்யுங்கள்.",
      bn: "দুঃখিত, আমার জ্ঞানভান্ডারে সঠিক উত্তর পাওয়া যায়নি। অনুগ্রহ করে প্রশ্নটি আরও স্পষ্ট করুন।",
      te: "క్షమించండి, సరైన సమాధానం కనుగొనబడలేదు. దయచేసి ప్రశ్నను మరింత స్పష్టంగా అడగండి.",
    };
    return fallback[lang] || fallback.en;
  }

  const headers: Record<string, string> = {
    hi: "आपके प्रश्न के आधार पर, नीचे दी गई जानकारी विश्वसनीय स्रोतों से ली गई है:",
    en: "Based on your question, here is grounded guidance from trusted sources:",
    mr: "तुमच्या प्रश्नाच्या आधारे, विश्वसनीय स्रोतांमधून खालील माहिती:",
    ta: "உங்கள் கேள்விக்கு, நம்பகமான ஆதாரங்களில் இருந்து பின்வரும் தகவல்:",
    bn: "আপনার প্রশ্নের উপর ভিত্তি করে, নির্ভরযোগ্য উৎস থেকে নিম্নলিখিত তথ্য:",
    te: "మీ ప్రశ్నకు నమ్మదగిన వనరుల నుండి క్రింది సమాచారం:",
  };

  // Compose answer from top chunks
  const parts: string[] = [];
  chunks.slice(0, 2).forEach((c, i) => {
    const firstLines = c.text.split("\n").slice(0, 8).join("\n");
    parts.push(`【${i + 1}】 ${firstLines}`);
  });
  return `${headers[lang] || headers.en}\n\n${parts.join("\n\n")}`;
}
