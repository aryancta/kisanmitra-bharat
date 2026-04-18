import { NextRequest, NextResponse } from "next/server";
import { MANDI_DATA, findMandi, toMandiCard } from "@/data/mandi";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const commodity = (searchParams.get("commodity") || "").toLowerCase();
  const district = (searchParams.get("district") || "").toLowerCase();
  const q = `${commodity} ${district}`.trim();
  const row = findMandi(q) || MANDI_DATA.find((r) => r.commodity.toLowerCase() === commodity);
  if (!row) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json({
    ...toMandiCard(row),
    trend_30d: row.trend_30d,
  });
}
