import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const base = (process.env.FF_LEADERBOARD_BASE_URL ?? "https://freefirefwx-beta.squareweb.app").replace(/\/$/, "");
  const started = Date.now();
  try {
    const [versionResponse, leaderboardResponse] = await Promise.all([
      fetch(base + "/api/version", { headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" }, signal: AbortSignal.timeout(8000), cache: "no-store" }),
      fetch(base + "/api/leaderboard?region=ind", { headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" }, signal: AbortSignal.timeout(12000), cache: "no-store" }),
    ]);
    const version = await versionResponse.json().catch(() => null);
    const leaderboard = await leaderboardResponse.json().catch(() => null) as Record<string, unknown> | null;
    const entries = leaderboard && Array.isArray(leaderboard.leaderboardBasicInfo) ? leaderboard.leaderboardBasicInfo : [];
    const leaderboardHealthy = leaderboardResponse.ok && entries.length > 0 && leaderboard?.success !== false && leaderboard?.success !== "false";
    return NextResponse.json({
      success: versionResponse.ok && leaderboardHealthy,
      provider: "FreeFire FWX community API",
      checkedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
      versionEndpoint: { reachable: versionResponse.ok, httpStatus: versionResponse.status, data: version },
      indiaLeaderboard: { reachable: leaderboardHealthy, httpStatus: leaderboardResponse.status, entries: entries.length },
      error: leaderboardHealthy ? undefined : "The upstream version service may be reachable while the India leaderboard endpoint is unavailable.",
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({
      success: false,
      provider: "FreeFire FWX community API",
      checkedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Provider health check failed.",
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
