import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "../../../lib/api-security";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const regionSchema = z.enum(["IND", "BR"]);
const modeSchema = z.enum(["br", "cs"]);

export async function GET(request: NextRequest) {
  const limited = enforceRateLimit(request, "leaderboard", 30);
  if (limited) return limited;

  const region = regionSchema.safeParse((request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase());
  const mode = modeSchema.safeParse((request.nextUrl.searchParams.get("mode") ?? "br").toLowerCase());
  if (!region.success || !mode.success) {
    return NextResponse.json({ success: false, error: "Unsupported region or game mode." }, { status: 400 });
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({
      success: false,
      configured: false,
      leaderboardType: "dropzone-tracked-players",
      error: "The DropZone player database is not connected yet. This leaderboard ranks real players previously looked up on DropZone; it is not a global Garena Top 100.",
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    const result = mode.data === "br"
      ? await sql`
        WITH ranked AS (
          SELECT uid, region, nickname, level, provider,
            COALESCE(
              NULLIF(profile_payload->'basicInfo'->>'rankingPoints', '')::numeric,
              NULLIF(profile_payload->'basicinfo'->>'rankingpoints', '')::numeric,
              NULLIF(profile_payload->'basicInfo'->>'brRankPoint', '')::numeric,
              NULLIF(profile_payload->'basicinfo'->>'brankpoint', '')::numeric,
              0
            ) AS points,
            COALESCE(profile_payload->'basicInfo'->>'rank', profile_payload->'basicinfo'->>'rank') AS rank_code,
            COALESCE(profile_payload->'profileInfo'->>'avatarId', profile_payload->'profileinfo'->>'avatarid') AS avatar_id
          FROM players WHERE region = ${region.data}
        )
        SELECT ROW_NUMBER() OVER (ORDER BY points DESC, uid ASC) AS position,
          uid AS player_id, region, nickname, level, points, rank_code, avatar_id, provider
        FROM ranked WHERE points IS NOT NULL ORDER BY points DESC, uid ASC LIMIT 100
      `
      : await sql`
        WITH ranked AS (
          SELECT uid, region, nickname, level, provider,
            COALESCE(
              NULLIF(profile_payload->'basicInfo'->>'csRankingPoints', '')::numeric,
              NULLIF(profile_payload->'basicinfo'->>'csrankingpoints', '')::numeric,
              NULLIF(profile_payload->'basicInfo'->>'csRankPoint', '')::numeric,
              NULLIF(profile_payload->'basicinfo'->>'csrankpoint', '')::numeric,
              0
            ) AS points,
            COALESCE(profile_payload->'basicInfo'->>'csRank', profile_payload->'basicinfo'->>'csrank') AS rank_code,
            COALESCE(profile_payload->'profileInfo'->>'avatarId', profile_payload->'profileinfo'->>'avatarid') AS avatar_id
          FROM players WHERE region = ${region.data}
        )
        SELECT ROW_NUMBER() OVER (ORDER BY points DESC, uid ASC) AS position,
          uid AS player_id, region, nickname, level, points, rank_code, avatar_id, provider
        FROM ranked ORDER BY points DESC, uid ASC LIMIT 100
      `;

    const entries = (result as unknown as Array<Record<string, unknown>>).map((row) => ({
      playerPosition: row.position,
      playerId: row.player_id,
      playerNickname: row.nickname,
      playerPoints: row.points,
      region: row.region,
      level: row.level,
      rank: row.rank_code,
      avatarId: row.avatar_id,
      provider: row.provider,
    }));

    return NextResponse.json({
      success: true,
      configured: true,
      leaderboardType: "dropzone-tracked-players",
      source: "DropZone Neon database",
      region: region.data,
      mode: mode.data,
      updatedAt: new Date().toISOString(),
      entries,
      note: "Community tracked players only. This is not the official global Free Fire Top 100.",
    }, { headers: { "Cache-Control": "public, s-maxage=60, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("DropZone leaderboard query failed:", error instanceof Error ? error.message : "Unknown database error");
    return NextResponse.json({
      success: false,
      configured: true,
      error: "The DropZone database could not return the tracked-player leaderboard.",
    }, { status: 503, headers: { "Cache-Control": "no-store" } });
  }
}
