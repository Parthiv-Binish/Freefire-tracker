import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const leaderboardBase = (process.env.FF_LEADERBOARD_BASE_URL ?? "https://freefirefwx-beta.squareweb.app").replace(/\/$/, "");
  const profileBase = (process.env.FF_NFTOKEN_BASE_URL ?? "https://api2.nftoken.info").replace(/\/$/, "");
  const started = Date.now();
  try {
    const [versionResponse, leaderboardResponse, profileResponse] = await Promise.all([
      fetch(leaderboardBase + "/api/version", { headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" }, signal: AbortSignal.timeout(8000), cache: "no-store" }),
      fetch(leaderboardBase + "/api/leaderboard?region=ind", { headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" }, signal: AbortSignal.timeout(12000), cache: "no-store" }),
      fetch(profileBase + "/check_key", { headers: { Accept: "application/json", "User-Agent": "DropZone/1.0" }, signal: AbortSignal.timeout(8000), cache: "no-store" }),
    ]);
    const version = await versionResponse.json().catch(() => null);
    const leaderboard = await leaderboardResponse.json().catch(() => null) as Record<string, unknown> | null;
    const profile = await profileResponse.json().catch(() => null) as Record<string, unknown> | null;
    const entries = leaderboard && Array.isArray(leaderboard.leaderboardBasicInfo) ? leaderboard.leaderboardBasicInfo : [];
    const leaderboardHealthy = leaderboardResponse.ok && entries.length > 0 && leaderboard?.success !== false && leaderboard?.success !== "false";
    const profileHealthy = profileResponse.ok && profile?.status === "no_key_required";
    return NextResponse.json({
      success: leaderboardHealthy && profileHealthy,
      checkedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
      providers: {
        profile: { name: "NFTOKEN (no-key profile fallback)", reachable: profileHealthy, httpStatus: profileResponse.status, data: profile },
        leaderboard: {
          name: "FreeFire FWX community API",
          reachable: leaderboardHealthy,
          httpStatus: leaderboardResponse.status,
          entries: entries.length,
          versionEndpoint: { reachable: versionResponse.ok, httpStatus: versionResponse.status, data: version },
        },
      },
      error: !leaderboardHealthy ? "India leaderboard provider is unavailable." : !profileHealthy ? "No-key profile provider health check failed." : undefined,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({
      success: false,
      checkedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
      error: error instanceof Error ? error.message : "Provider health check failed.",
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
