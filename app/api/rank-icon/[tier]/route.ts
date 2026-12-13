import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "../../../../lib/api-security";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const tiers = new Set([
  "bronze", "silver", "gold", "platinum", "diamond",
  "heroic", "elite-heroic", "master", "elite-master", "grandmaster",
]);

export async function GET(request: NextRequest, context: { params: Promise<{ tier: string }> }) {
  const limited = enforceRateLimit(request, "rank-icon", 60);
  if (limited) return limited;

  const { tier: rawTier } = await context.params;
  const tier = rawTier.toLowerCase();
  if (!tiers.has(tier)) {
    return NextResponse.json({ error: "Unsupported rank tier." }, { status: 404, headers: { "Cache-Control": "no-store" } });
  }

  const base = process.env.RANK_ICON_API_BASE_URL?.trim().replace(/\/$/, "");
  if (!base) {
    return NextResponse.json({ error: "Rank artwork provider is not configured." }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  let upstream: URL;
  try {
    upstream = new URL(base + "/" + encodeURIComponent(tier) + ".png");
    if (upstream.protocol !== "https:") throw new Error("HTTPS required");
  } catch {
    return NextResponse.json({ error: "Invalid rank artwork provider configuration." }, { status: 503 });
  }

  try {
    const headers: Record<string, string> = { Accept: "image/png,image/webp,image/jpeg" };
    const key = process.env.RANK_ICON_API_KEY?.trim();
    if (key) headers.Authorization = "Bearer " + key;
    const response = await fetch(upstream, { headers, cache: "no-store", redirect: "error", signal: AbortSignal.timeout(8000) });
    if (!response.ok) return NextResponse.json({ error: "Rank artwork is unavailable." }, { status: response.status === 404 ? 404 : 502 });
    const contentType = response.headers.get("content-type")?.split(";")[0].trim() ?? "";
    if (!["image/png", "image/webp", "image/jpeg"].includes(contentType)) {
      return NextResponse.json({ error: "Rank artwork provider returned an unsupported image type." }, { status: 502 });
    }
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > 2_000_000) {
      return NextResponse.json({ error: "Rank artwork exceeded the allowed size." }, { status: 502 });
    }
    return new NextResponse(bytes, {
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(bytes.byteLength),
        "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return NextResponse.json({ error: "Could not reach the rank artwork provider." }, { status: 502, headers: { "Cache-Control": "no-store" } });
  }
}
