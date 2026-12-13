import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uidSchema = z.string().regex(/^\d{5,15}$/);

export async function GET(request: NextRequest) {
  const key = process.env.FF_API_KEY;
  const uid = uidSchema.safeParse(request.nextUrl.searchParams.get("uid") ?? "");
  const region = (request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase();
  const result: Record<string, unknown> = {
    checkedAt: new Date().toISOString(),
    profileProvider: {
      name: "Free Fire Community API",
      configured: Boolean(key),
      tested: false,
      reachable: false,
      message: key ? "API key configured; supply ?uid=... to run a live profile and stats test." : "FF_API_KEY is missing. The documented provider requires a server-side API key.",
    },
    database: {
      name: "Neon Postgres",
      configured: Boolean(process.env.DATABASE_URL),
      reachable: false,
    },
    trackedLeaderboard: {
      available: Boolean(process.env.DATABASE_URL),
      description: "DropZone community rankings from profiles successfully stored in Neon.",
    },
    globalLeaderboard: {
      available: false,
      message: "No verified live India global leaderboard source is currently available. The FWX host returned 404; HL Gaming documents its API as paused and India as unavailable.",
    },
  };

  if (process.env.DATABASE_URL) {
    try {
      const sql = neon(process.env.DATABASE_URL);
      await sql`SELECT 1 AS ok`;
      (result.database as Record<string, unknown>).reachable = true;
    } catch (error) {
      (result.database as Record<string, unknown>).message = error instanceof Error ? error.message : "Database connection failed.";
    }
  }

  if (key && uid.success && ["IND", "SG", "BR"].includes(region)) {
    const base = (process.env.FF_API_BASE_URL ?? "https://developers.freefirecommunity.com/api/v1").replace(/\/$/, "");
    const apiRegion = region === "IND" ? "ind" : region === "BR" ? "br" : "sg";
    const headers = { "x-api-key": key, "User-Agent": process.env.FF_API_USER_AGENT ?? "DropZone/1.0", Accept: "application/json" };
    const infoUrl = new URL(base + "/info");
    infoUrl.searchParams.set("region", apiRegion);
    infoUrl.searchParams.set("uid", uid.data);
    const statsUrl = new URL(base + "/stats");
    statsUrl.searchParams.set("region", apiRegion);
    statsUrl.searchParams.set("uid", uid.data);
    try {
      const [infoResponse, statsResponse] = await Promise.all([
        fetch(infoUrl, { headers, signal: AbortSignal.timeout(12000), cache: "no-store" }),
        fetch(statsUrl, { headers, signal: AbortSignal.timeout(12000), cache: "no-store" }),
      ]);
      const profile = result.profileProvider as Record<string, unknown>;
      profile.tested = true;
      profile.reachable = infoResponse.ok && statsResponse.ok;
      profile.uid = uid.data;
      profile.http = { info: infoResponse.status, stats: statsResponse.status };
      if (!infoResponse.ok || !statsResponse.ok) profile.message = "The API key was sent, but one or more live player endpoints returned an error.";
      else profile.message = "Live profile and stats endpoints responded successfully for the supplied UID.";
    } catch (error) {
      const profile = result.profileProvider as Record<string, unknown>;
      profile.tested = true;
      profile.message = error instanceof Error ? error.message : "Live provider test failed.";
    }
  }

  const database = result.database as Record<string, unknown>;
  const profile = result.profileProvider as Record<string, unknown>;
  result.ready = Boolean(database.reachable && profile.reachable);
  return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
}
