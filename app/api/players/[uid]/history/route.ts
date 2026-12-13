import { NextRequest, NextResponse } from "next/server";
import { enforceRateLimit } from "../../../../../lib/api-security";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const uidSchema = z.string().regex(/^\\d{5,15}$/);
const regionSchema = z.enum(["IND", "SG", "BR", "US", "BD", "ID", "ME", "PK", "RU", "TH", "TW", "VN", "CIS"]);

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
}
function number(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return null;
}

export async function GET(request: NextRequest, context: { params: Promise<{ uid: string }> }) {
  const limited = enforceRateLimit(request, "player-history", 20);
  if (limited) return limited;

  const { uid: rawUid } = await context.params;
  const uid = uidSchema.safeParse(rawUid);
  const region = regionSchema.safeParse((request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase());
  if (!uid.success || !region.success) {
    return NextResponse.json({ success: false, error: "Invalid player UID or region." }, { status: 400 });
  }
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ success: true, configured: false, points: [], message: "Rank history starts after DropZone database tracking is enabled." });
  }

  try {
    const sql = neon(process.env.DATABASE_URL);
    const rows = await sql`
      SELECT captured_at, profile_payload
      FROM player_snapshots
      WHERE region = ${region.data} AND uid = ${uid.data}
      ORDER BY captured_at DESC
      LIMIT 40
    ` as unknown as Array<{ captured_at: Date | string; profile_payload: unknown }>;
    const points = rows.reverse().map((row) => {
      const profile = record(row.profile_payload);
      const basic = record(profile.basicInfo ?? profile.basicinfo);
      return {
        capturedAt: new Date(String(row.captured_at)).toISOString(),
        brPoints: number(basic.rankingPoints ?? basic.brRankPoint ?? basic.brankpoint),
        csPoints: number(basic.csRankingPoints ?? basic.csRankPoint ?? basic.csrankpoint),
        level: number(basic.level ?? basic.accountlevel),
      };
    });
    return NextResponse.json({
      success: true,
      configured: true,
      points,
      message: points.length < 2 ? "Rank progression appears after DropZone records at least two different profile snapshots." : undefined,
    }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("DropZone history query failed:", error instanceof Error ? error.message : "Unknown database error");
    return NextResponse.json({ success: false, error: "Could not load player rank history." }, { status: 503 });
  }
}
