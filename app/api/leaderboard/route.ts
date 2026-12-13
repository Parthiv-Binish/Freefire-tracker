import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const regionSchema = z.enum(["ind", "br"]);
const modeSchema = z.enum(["rank", "pass"]);

export async function GET(request: NextRequest) {
  const region = regionSchema.safeParse((request.nextUrl.searchParams.get("region") ?? "ind").toLowerCase());
  const mode = modeSchema.safeParse((request.nextUrl.searchParams.get("mode") ?? "rank").toLowerCase());

  if (!region.success || !mode.success) {
    return NextResponse.json({ success: false, error: "Unsupported region or leaderboard mode." }, { status: 400 });
  }

  const base = (process.env.FF_LEADERBOARD_BASE_URL ?? "https://freefirefwx-beta.squareweb.app").replace(/\/$/, "");
  const endpoint = mode.data === "pass" ? "/api/leaderboard_pass" : "/api/leaderboard";
  const url = new URL(base + endpoint);
  url.searchParams.set("region", region.data);

  const started = Date.now();
  try {
    const response = await fetch(url, {
      headers: { Accept: "application/json", "User-Agent": "DropZone/1.0 (+https://github.com/Parthiv-Binish/Freefire-tracker)" },
      signal: AbortSignal.timeout(12000),
      next: { revalidate: 60 },
    });
    const body = await response.json() as Record<string, unknown>;

    if (!response.ok || body.success === false || body.success === "false") {
      return NextResponse.json({
        success: false,
        error: typeof body.error === "string" ? body.error : "Leaderboard provider returned an unsuccessful response.",
        source: "FreeFire FWX community API",
        upstreamStatus: response.status,
        latencyMs: Date.now() - started,
      }, { status: 502, headers: { "Cache-Control": "no-store" } });
    }

    const key = mode.data === "pass" ? "leaderboardPass" : "leaderboardBasicInfo";
    const entries = body[key];
    if (!Array.isArray(entries)) {
      return NextResponse.json({
        success: false,
        error: "The provider response did not contain the documented leaderboard array.",
        source: "FreeFire FWX community API",
        latencyMs: Date.now() - started,
      }, { status: 502, headers: { "Cache-Control": "no-store" } });
    }

    return NextResponse.json({
      success: true,
      source: "FreeFire FWX community API",
      region: region.data.toUpperCase(),
      mode: mode.data,
      updatedAt: new Date().toISOString(),
      latencyMs: Date.now() - started,
      entries,
    }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Leaderboard provider is unreachable.",
      source: "FreeFire FWX community API",
      latencyMs: Date.now() - started,
    }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
