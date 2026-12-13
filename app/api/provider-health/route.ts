import { NextRequest, NextResponse } from "next/server";
import { adminAuthorized, enforceRateLimit } from "../../../lib/api-security";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uidSchema = z.string().regex(/^\\d{5,15}$/);
const regions = ["IND", "SG", "BR", "US", "BD", "ID", "ME", "PK", "RU", "TH", "TW", "VN", "CIS"];

export async function GET(request: NextRequest) {
  if (!adminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const limited = enforceRateLimit(request, "provider-health", 5);
  if (limited) return limited;

  const uid = uidSchema.safeParse(request.nextUrl.searchParams.get("uid") ?? "");
  const region = (request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase();
  const base = process.env.DROPZONE_DATA_API_URL;
  const token = process.env.DROPZONE_GATEWAY_TOKEN;
  const database: Record<string, unknown> = {
    name: "Neon Postgres",
    configured: Boolean(process.env.DATABASE_URL),
    reachable: false,
  };
  const profile: Record<string, unknown> = {
    name: "GamesKinbo via Render FastAPI",
    configured: Boolean(base && token),
    tested: false,
    reachable: false,
    message: "Provide a real UID to run a live upstream test.",
  };

  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      await sql`SELECT 1 AS ok`;
      database.reachable = true;
    } catch (error) {
      database.message = error instanceof Error ? error.message : "Database connection failed.";
    }
  }

  if (!base || !token) {
    profile.message = "DROPZONE_DATA_API_URL or DROPZONE_GATEWAY_TOKEN is missing in Vercel.";
  } else if (uid.success && regions.includes(region)) {
    try {
      const url = new URL("/v1/player/" + encodeURIComponent(uid.data), base);
      url.searchParams.set("region", region);
      const response = await fetch(url, {
        headers: { Authorization: "Bearer " + token, Accept: "application/json" },
        signal: AbortSignal.timeout(18000),
        cache: "no-store",
      });
      const payload = await response.json().catch(() => null) as Record<string, unknown> | null;
      const upstreamProfile = payload?.profile as Record<string, unknown> | undefined;
      profile.tested = true;
      profile.reachable = response.ok && Boolean(upstreamProfile?.AccountInfo);
      profile.httpStatus = response.status;
      profile.uid = uid.data;
      if (!profile.reachable) {
        const detail = typeof payload?.detail === "string" ? payload.detail : typeof payload?.error === "string" ? payload.error : "Render did not return a valid GamesKinbo player profile.";
        profile.message = detail;
      } else {
        profile.message = "Render gateway and GamesKinbo returned a live player profile.";
      }
    } catch (error) {
      profile.tested = true;
      profile.message = error instanceof Error ? error.message : "Render provider test failed.";
    }
  } else if (!uid.success) {
    profile.message = "Provide a valid 5–15 digit UID.";
  } else {
    profile.message = "Unsupported region.";
  }

  const trackedLeaderboard = {
    available: Boolean(database.reachable),
    description: "DropZone community rankings from real profiles stored in Neon.",
  };
  const globalLeaderboard = {
    available: false,
    message: "No verified live India global Top-100 endpoint is currently available.",
  };

  return NextResponse.json({
    checkedAt: new Date().toISOString(),
    ready: Boolean(database.reachable && profile.reachable),
    profileProvider: profile,
    database,
    trackedLeaderboard,
    globalLeaderboard,
  }, { headers: { "Cache-Control": "no-store" } });
}
