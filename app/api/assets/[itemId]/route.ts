import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "../../../../lib/api-security";
import { z } from "zod";

export const runtime = "nodejs";
const idSchema = z.string().regex(/^\d{5,15}$/);
const CDN_BASE = "https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/";

export async function GET(request: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  const limited = enforceRateLimit(request, "asset-proxy", 60);
  if (limited) return limited;

  const { itemId } = await context.params;
  if (!idSchema.safeParse(itemId).success) return NextResponse.json({ error: "Invalid Free Fire item ID." }, { status: 400 });

  try {
    const response = await fetch(CDN_BASE + encodeURIComponent(itemId) + ".png", {
      headers: { Accept: "image/png" },
      signal: AbortSignal.timeout(8000),
      next: { revalidate: 86400 },
    });
    if (!response.ok) return NextResponse.json({ error: "This item icon is not available in the community asset library." }, { status: response.status === 404 ? 404 : 502 });
    const contentType = response.headers.get("content-type")?.split(";")[0].trim();
    if (contentType !== "image/png") return NextResponse.json({ error: "Asset CDN returned an unsupported response." }, { status: 502 });
    const bytes = await response.arrayBuffer();
    if (bytes.byteLength === 0 || bytes.byteLength > 2000000) return NextResponse.json({ error: "Asset image is empty or too large." }, { status: 502 });
    return new NextResponse(bytes, { headers: { "Content-Type": "image/png", "Content-Length": String(bytes.byteLength), "Cache-Control": "public, max-age=86400, s-maxage=604800, stale-while-revalidate=2592000", "X-Content-Type-Options": "nosniff" } });
  } catch {
    return NextResponse.json({ error: "Community asset CDN is temporarily unreachable." }, { status: 502 });
  }
}