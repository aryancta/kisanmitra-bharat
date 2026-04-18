import { NextRequest, NextResponse } from "next/server";

export const runtime = "nodejs";

const MOCKS: Record<string, string[]> = {
  hi: [
    "मेरे टमाटर के पत्ते पीले क्यों हो रहे हैं?",
    "आज इंदौर में सोयाबीन का भाव क्या है?",
    "क्या मुझे पीएम किसान योजना मिल सकती है?",
  ],
  mr: ["आज लातूर मध्ये सोयाबीनचा भाव किती आहे?"],
  ta: ["குண்டூரில் மிளகாய் விலை என்ன?"],
  bn: ["পশ্চিমবঙ্গে আবহাওয়ার পূর্বাভাস কী?"],
  te: ["నేడు ఆదిలాబాద్ లో పత్తి ధర ఎంత?"],
  en: ["What is today's soybean price at Indore mandi?"],
};

export async function POST(req: NextRequest) {
  const form = await req.formData().catch(() => null);
  const language = (form?.get("language") as string) || "hi";
  const pool = MOCKS[language] || MOCKS.hi;
  const transcript = pool[Math.floor(Math.random() * pool.length)];
  return NextResponse.json({ transcript, confidence: 0.92 });
}
