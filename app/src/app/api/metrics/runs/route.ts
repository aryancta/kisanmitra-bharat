import { NextRequest, NextResponse } from "next/server";
import { getRuns } from "@/lib/store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = parseInt(searchParams.get("limit") || "10", 10);
  return NextResponse.json({ runs: getRuns(limit) });
}
