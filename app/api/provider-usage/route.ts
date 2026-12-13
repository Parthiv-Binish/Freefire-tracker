import { NextRequest, NextResponse } from "next/server";
import { adminAuthorized, enforceRateLimit } from "../../../lib/api-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  if (!adminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const limited = enforceRateLimit(request, "provider-usage", 5);
  if (limited) return limited;
  const key = process.env.GAMESKINBO_API_KEY;
  if (!key) {
    return NextResponse.json({ success: false, error: "GAMESKINBO_API_KEY is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const base = (process.env.GAMESKINBO_API_BASE_URL ?? "https://api.gameskinbo.com").replace(/\/$/, "");
    const response = await fetch(base + "/api/usage", {
      headers: { "x-api-key": key, "User-Agent": "DropZone/1.0", Accept: "application/json" },
      signal: AbortSignal.timeout(10000),
      cache: "no-store",
    });
    const body = await response.json().catch(() => null);
    if (!response.ok) return NextResponse.json({ success: false, error: "GamesKinbo usage endpoint returned HTTP " + response.status }, { status: 502 });
    return NextResponse.json({ success: true, provider: "GamesKinbo", usage: body }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    return NextResponse.json({ success: false, error: error instanceof Error ? error.message : "Unable to read provider usage." }, { status: 502 });
  }
}
