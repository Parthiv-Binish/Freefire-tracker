import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const base = (process.env.FF_LEADERBOARD_BASE_URL ?? "https://freefirefwx-beta.squareweb.app").replace(/\/$/, "");
  const started = Date.now();
  try {
    const response = await fetch(base + "/api/version", {
      headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" },
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    });
    const body = await response.json().catch(() => null);
    return NextResponse.json({
      success: response.ok,
      provider: "FreeFire FWX community API",
      configured: true,
      reachable: response.ok,
      httpStatus: response.status,
      latencyMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
      data: body,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({
      success: false,
      provider: "FreeFire FWX community API",
      configured: true,
      reachable: false,
      latencyMs: Date.now() - started,
      checkedAt: new Date().toISOString(),
      error: error instanceof Error ? error.message : "Provider health check failed.",
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
