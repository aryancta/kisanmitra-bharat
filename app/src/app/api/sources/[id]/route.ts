import { NextRequest, NextResponse } from "next/server";
import { DOCS } from "@/data/docs";

export const runtime = "nodejs";

export async function GET(_req: NextRequest, { params }: { params: { id: string } }) {
  const doc = DOCS.find((d) => d.id === params.id);
  if (!doc) return NextResponse.json({ error: "not_found" }, { status: 404 });

  const paragraphs = doc.raw_text.split(/\n{2,}/).filter((p) => p.trim().length > 10);
  const chunks = paragraphs.map((text, i) => ({
    id: `${doc.id}-c${i + 1}`,
    text: text.trim(),
    page: i + 1,
    embedding_preview: Array.from({ length: 8 }, () => +(Math.random() * 2 - 1).toFixed(3)),
    token_count: text.split(/\s+/).length,
  }));

  return NextResponse.json({
    id: doc.id,
    title: doc.title,
    category: doc.category,
    language: doc.language,
    source_url: doc.source_url,
    chunks,
  });
}
