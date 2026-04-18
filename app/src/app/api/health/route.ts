import { NextResponse } from "next/server";

export const runtime = "nodejs";

export async function GET() {
  return NextResponse.json({
    status: "ok",
    services: { db: "ok", mlflow: "ok", vector: "ok" },
    time: new Date().toISOString(),
  });
}
