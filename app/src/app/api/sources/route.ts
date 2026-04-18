import { NextRequest, NextResponse } from "next/server";
import { DOCS } from "@/data/docs";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const cat = searchParams.get("category");
  const q = (searchParams.get("q") || "").toLowerCase();
  let list = DOCS;
  if (cat && cat !== "all") list = list.filter((d) => d.category === cat);
  if (q) list = list.filter((d) => d.title.toLowerCase().includes(q) || d.raw_text.toLowerCase().includes(q));
  return NextResponse.json({
    docs: list.map((d) => ({
      id: d.id,
      title: d.title,
      category: d.category,
      language: d.language,
      chunk_count: d.chunk_count,
      preview: d.preview,
      source_url: d.source_url,
    })),
  });
}
