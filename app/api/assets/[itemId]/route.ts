import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "../../../../lib/api-security";
import { z } from "zod";

export const runtime = "nodejs";
const idSchema = z.string().regex(/^\d{5,15}$/);

export async function GET(_request: NextRequest, context: { params: Promise<{ itemId: string }> }) {
  const limited = enforceRateLimit(_request, "asset-proxy", 60);
  if (limited) return limited;

  const { itemId } = await context.params;
  if (!idSchema.safeParse(itemId).success) return NextResponse.json({ error: "Invalid Free Fire item ID." }, { status: 400 });
  const key = process.env.FF_API_KEY;
  if (!key) return NextResponse.json({ error: "Free Fire asset API is not configured." }, { status: 503 });

  const url = new URL((process.env.FF_API_BASE_URL ?? "https://developers.freefirecommunity.com/api/v1").replace(/\/$/, "") + "/image");
  url.searchParams.set("itemID", itemId);
  try {
    const response = await fetch(url, {
      headers: { "x-api-key": key, "User-Agent": process.env.FF_API_USER_AGENT ?? "DropZone/1.0", Accept: "image/png,image/jpeg" },
      signal: AbortSignal.timeout(10000),
      next: { revalidate: 86400 },
    });
    if (!response.ok) return NextResponse.json({ error: "Asset not available from the configured provider." }, { status: response.status === 404 ? 404 : 502 });
    const contentType = response.headers.get("content-type") ?? "image/png";
    if (!contentType.startsWith("image/")) return NextResponse.json({ error: "Asset provider returned a non-image response." }, { status: 502 });
    return new NextResponse(await response.arrayBuffer(), {
      headers: { "Content-Type": contentType, "Cache-Control": "public, max-age=86400, s-maxage=604800", "X-Content-Type-Options": "nosniff" },
    });
  } catch {
    return NextResponse.json({ error: "Asset provider is unreachable." }, { status: 502 });
  }
}
