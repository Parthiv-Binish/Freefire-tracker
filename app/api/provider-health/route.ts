import { NextRequest, NextResponse } from "next/server";
import { adminAuthorized, enforceRateLimit } from "../../../lib/api-security";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uidSchema = z.string().regex(/^\d{5,15}$/);

export async function GET(request: NextRequest) {
  if (!adminAuthorized(request)) return NextResponse.json({ error: "Unauthorized" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  const limited = enforceRateLimit(request, "provider-health", 5);
  if (limited) return limited;

  const provider = process.env.FF_PROVIDER || "gameskinbo";
  const uid = uidSchema.safeParse(request.nextUrl.searchParams.get("uid") ?? "");
  const region = (request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase();
  const database: Record<string, unknown> = {
    name: "Neon Postgres",
    configured: Boolean(process.env.DATABASE_URL),
    reachable: false,
  };
  const profile: Record<string, unknown> = {
    name: provider === "gameskinbo" ? "GamesKinbo Free Fire Info API" : "Free Fire Community API",
    configured: provider === "gameskinbo" ? Boolean(process.env.GAMESKINBO_API_KEY) : Boolean(process.env.FF_API_KEY),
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

  if (!profile.configured) {
    profile.message = provider === "gameskinbo"
      ? "GAMESKINBO_API_KEY is missing. Create a free key at https://api.gameskinbo.com/login."
      : "FF_API_KEY is missing. Create a key in the Free Fire Community developer dashboard.";
  } else if (uid.success && ["IND", "SG", "BR", "US", "BD", "ID", "ME", "PK", "RU", "TH", "TW", "VN", "CIS"].includes(region)) {
    try {
      const headers = provider === "gameskinbo"
        ? { "x-api-key": process.env.GAMESKINBO_API_KEY as string, "User-Agent": "DropZone/1.0", Accept: "application/json" }
        : { "x-api-key": process.env.FF_API_KEY as string, "User-Agent": process.env.FF_API_USER_AGENT ?? "DropZone/1.0", Accept: "application/json" };
      let url: URL;
      if (provider === "gameskinbo") {
        url = new URL((process.env.GAMESKINBO_API_BASE_URL ?? "https://api.gameskinbo.com").replace(/\/$/, "") + "/ff-info/get");
        url.searchParams.set("uid", uid.data);
        url.searchParams.set("region", region);
      } else {
        const apiRegion = region === "IND" ? "ind" : region === "BR" || region === "US" ? "br" : "sg";
        url = new URL((process.env.FF_API_BASE_URL ?? "https://developers.freefirecommunity.com/api/v1").replace(/\/$/, "") + "/info");
        url.searchParams.set("uid", uid.data);
        url.searchParams.set("region", apiRegion);
      }
      const response = await fetch(url, { headers, signal: AbortSignal.timeout(15000), cache: "no-store" });
      const payload = await response.json().catch(() => null) as Record<string, unknown> | null;
      profile.tested = true;
      profile.reachable = response.ok && Boolean(payload?.AccountInfo || payload?.basicInfo);
      profile.httpStatus = response.status;
      profile.uid = uid.data;
      if (!profile.reachable) profile.message = typeof payload?.error === "string" ? payload.error : "Provider did not return a valid player profile.";
      else profile.message = "Live profile endpoint responded successfully for the supplied UID.";
    } catch (error) {
      profile.tested = true;
      profile.message = error instanceof Error ? error.message : "Live provider test failed.";
    }
  }

  const trackedLeaderboard = {
    available: Boolean(database.reachable),
    description: "DropZone community rankings from real profiles stored in Neon.",
  };
  const globalLeaderboard = {
    available: false,
    message: "No verified live India global Top-100 endpoint is currently available. HL Gaming documents its API as paused and India as unavailable.",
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
