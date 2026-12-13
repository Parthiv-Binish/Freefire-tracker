import { NextRequest, NextResponse } from "next/server";
import { neon } from "@neondatabase/serverless";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
const uidSchema = z.string().regex(/^\d{5,15}$/);
const regionSchema = z.enum(["IND", "SG", "BR", "US", "BD", "ID", "ME", "PK", "RU", "TH", "TW", "VN", "CIS"]);
const json = (body: unknown, status = 200) => NextResponse.json(body, { status, headers: { "Cache-Control": "no-store" } });

async function getJson(url: URL, extraHeaders: Record<string, string> = {}) {
  const response = await fetch(url, { headers: { Accept: "application/json", ...extraHeaders }, signal: AbortSignal.timeout(15000), next: { revalidate: 600 } });
  if (!response.ok) {
    const detail = await response.json().catch(() => null) as Record<string, unknown> | null;
    throw new Error(typeof detail?.error === "string" ? detail.error : "Provider returned HTTP " + response.status);
  }
  return response.json();
}

export async function GET(request: NextRequest, context: { params: Promise<{ uid: string }> }) {
  const { uid: rawUid } = await context.params;
  const uid = uidSchema.safeParse(rawUid);
  const region = regionSchema.safeParse((request.nextUrl.searchParams.get("region") ?? "IND").toUpperCase());
  if (!uid.success) return json({ error: "Invalid UID. Use 5–15 digits." }, 400);
  if (!region.success) return json({ error: "Unsupported region." }, 400);

  let sql: ReturnType<typeof neon> | null = process.env.DATABASE_URL ? neon(process.env.DATABASE_URL) : null;
  let storageConfigured = Boolean(sql);
  let staleRecord: { profile_payload: unknown; stats_payload: unknown; provider: unknown; fetched_at: unknown } | null = null;

  if (sql) {
    try {
      const cachedResult = await sql`
        SELECT profile_payload, stats_payload, provider, fetched_at
        FROM players WHERE region = ${region.data} AND uid = ${uid.data} LIMIT 1
      `;
      const cached = cachedResult as unknown as Array<Record<string, unknown>>;
      if (cached.length) {
        staleRecord = {
          profile_payload: cached[0].profile_payload,
          stats_payload: cached[0].stats_payload,
          provider: cached[0].provider,
          fetched_at: cached[0].fetched_at,
        };
        const fetchedAt = new Date(String(cached[0].fetched_at));
        if (Date.now() - fetchedAt.getTime() < 10 * 60 * 1000) {
          const stats = cached[0].stats_payload as Record<string, unknown> | null;
          return json({ success: true, provider: cached[0].provider, fetchedAt: fetchedAt.toISOString(), cached: true,
            storageConfigured: true, profile: cached[0].profile_payload, br: stats?.br ?? null, cs: stats?.cs ?? null });
        }
      }
    } catch (error) {
      console.error("DropZone Neon read failed:", error instanceof Error ? error.message : "Unknown database error");
      sql = null;
      storageConfigured = false;
    }
  }

  try {
    const provider = process.env.FF_PROVIDER || "gameskinbo";
    let profile: Record<string, unknown>;
    let br: Record<string, unknown> | null;
    let cs: Record<string, unknown> | null = null;\n    let warning: string | undefined;

    if (provider === "gameskinbo") {
      const key = process.env.GAMESKINBO_API_KEY;
      if (!key) return json({ error: "GamesKinbo free API key is not configured. Create a free key at api.gameskinbo.com/login and add it to Vercel as GAMESKINBO_API_KEY." }, 503);
      const infoUrl = new URL((process.env.GAMESKINBO_API_BASE_URL ?? "https://api.gameskinbo.com").replace(/\/$/, "") + "/ff-info/get");
      infoUrl.searchParams.set("uid", uid.data);
      infoUrl.searchParams.set("region", region.data);
      const payload = await getJson(infoUrl, { "x-api-key": key, "User-Agent": "DropZone/1.0" }) as Record<string, unknown>;
      const account = payload.AccountInfo as Record<string, unknown> | undefined;
      const profileData = payload.AccountProfileInfo as Record<string, unknown> | undefined;
      if (!account || !profileData) throw new Error("GamesKinbo response did not contain AccountInfo and AccountProfileInfo.");
      const equipped = (payload.EquippedItemsInfo ?? {}) as Record<string, unknown>;
      const guild = payload.GuildInfo as Record<string, unknown> | undefined;
      profile = {
        basicInfo: {
          accountId: account.AccountID ?? uid.data,
          nickname: account.AccountName,
          level: account.AccountLevel,
          region: account.AccountRegion,
          rank: profileData.BrMaxRank,
          maxRank: profileData.BrMaxRank,
          rankingPoints: profileData.BrRankPoint,
          csRank: profileData.CsMaxRank,
          csMaxRank: profileData.CsMaxRank,
          csRankingPoints: profileData.CsRankPoint,
          liked: account.AccountLikes,
          seasonId: account.AccountSeasonId,
          exp: account.AccountEXP,
          headPic: equipped.EquippedAvatarId,
          bannerId: equipped.EquippedBannerId,
          createTime: account.AccountCreateTime,
          lastLogin: account.AccountLastLogin,
        },
        profileInfo: {
          avatarId: equipped.EquippedAvatarId,
          bannerId: equipped.EquippedBannerId,
          clothes: equipped.EquippedOutfit ?? [],
          weapons: equipped.EquippedWeapon ?? [],
          skills: equipped.EquippedSkills ?? [],
          bpBadges: equipped.EquippedBPBadges,
          bpId: equipped.EquippedBPID,
          showBrRank: profileData.ShowBrRank,
          showCsRank: profileData.ShowCsRank,
          title: profileData.Title,
        },
        clanBasicInfo: guild ? {
          clanId: guild.GuildID,
          clanName: guild.GuildName,
          clanLevel: guild.GuildLevel,
          memberNum: guild.GuildMember,
          guildOwner: guild.GuildOwner,
        } : undefined,
        clanLeaderInfo: payload.GuildOwnerInfo ?? {},
        petInfo: payload.PetInfo ?? {},
        socialInfo: payload.SocialInfo ?? {},
        creditScoreInfo: payload.CreditScoreInfo ?? {},
        providerData: payload,
      };
      br = null;
      cs = null;
      if (process.env.FF_API_KEY) {
        const statsBase = (process.env.FF_API_BASE_URL ?? "https://developers.freefirecommunity.com/api/v1").replace(/\/$/, "");
        const apiRegion = region.data === "IND" ? "ind" : region.data === "BR" || region.data === "US" ? "br" : "sg";
        const statsUrl = new URL(statsBase + "/stats");
        statsUrl.searchParams.set("region", apiRegion);
        statsUrl.searchParams.set("uid", uid.data);
        try {
          const statsResponse = await fetch(statsUrl, {
            headers: { "x-api-key": process.env.FF_API_KEY, "User-Agent": process.env.FF_API_USER_AGENT ?? "DropZone/1.0", Accept: "application/json" },
            signal: AbortSignal.timeout(15000),
            next: { revalidate: 600 },
          });
          if (statsResponse.ok) br = await statsResponse.json() as Record<string, unknown>;
          else warning = "GamesKinbo profile loaded, but the optional career-stat provider returned HTTP " + statsResponse.status + ".";
        } catch {
          warning = "GamesKinbo profile loaded, but the optional career-stat provider is unavailable.";
        }
      } else {
        warning = "GamesKinbo provides profile and BR/CS rank data. Add the optional Free Fire Community API key to unlock BR Solo/Duo/Squad career statistics.";
      }
    } else if (provider === "nftoken") {
      const base = (process.env.FF_NFTOKEN_BASE_URL ?? "https://api2.nftoken.info").replace(/\/$/, "");
      const infoUrl = new URL(base + "/get");
      infoUrl.searchParams.set("uid", uid.data);
      infoUrl.searchParams.set("region", region.data);
      let payload: Record<string, unknown> = {};
      try {
        payload = await getJson(infoUrl) as Record<string, unknown>;
      } catch {
        // Try the provider's auto-region endpoint if the region-specific route is unavailable.
      }
      let account = (payload.AccountInfo ?? payload.accountInfo) as Record<string, unknown> | undefined;
      if (!account) {
        const fallbackUrl = new URL(base + "/player-info");
        fallbackUrl.searchParams.set("uid", uid.data);
        try {
          payload = await getJson(fallbackUrl) as Record<string, unknown>;
          account = (payload.AccountInfo ?? payload.accountInfo) as Record<string, unknown> | undefined;
        } catch {
          // Try the lightweight no-key public profile endpoint below.
        }
      }
      if (!account) {
        const checkUrl = new URL(base + "/checkbanned");
        checkUrl.searchParams.set("id", uid.data);
        payload = await getJson(checkUrl) as Record<string, unknown>;
        if (payload.player_id && payload.nickname) {
          account = {
            AccountID: payload.player_id,
            AccountName: payload.nickname,
            AccountLevel: payload.level,
            AccountRegion: payload.region,
          };
        }
      }
      if (!account) throw new Error("NFTOKEN provider returned no supported profile fields (keys: " + Object.keys(payload).join(", ") + ").");
      const profileInfo = (payload.AccountProfileInfo ?? payload.accountProfileInfo) as Record<string, unknown> | undefined;
      const guild = (payload.GuildInfo ?? payload.guildInfo) as Record<string, unknown> | undefined;
      profile = {
        basicInfo: {
          accountId: account.AccountID ?? account.accountId,
          nickname: account.AccountName ?? account.nickname,
          level: account.AccountLevel ?? account.level,
          region: account.AccountRegion ?? account.region,
          rank: account.BrMaxRank ?? account.rank,
          maxRank: account.BrMaxRank ?? account.maxRank,
          rankingPoints: account.BrRankPoint ?? account.rankingPoints,
          csRank: account.CsMaxRank ?? account.csRank,
          csMaxRank: account.CsMaxRank ?? account.csMaxRank,
          csRankingPoints: account.CsRankPoint ?? account.csRankingPoints,
          liked: account.AccountLikes ?? account.likes,
          seasonId: account.AccountSeasonId ?? account.seasonId,
          bannerId: account.AccountBannerId ?? account.bannerId,
          headPic: account.AccountAvatarId ?? account.avatarId,
          weaponSkinShows: account.EquippedWeapon ?? account.weaponSkinShows,
        },
        profileInfo: { avatarId: account.AccountAvatarId ?? account.avatarId, clothes: profileInfo?.EquippedOutfit ?? profileInfo?.clothes ?? [] },
        clanBasicInfo: guild ? { clanId: guild.GuildID ?? guild.guildId, clanName: guild.GuildName ?? guild.guildName, clanLevel: guild.GuildLevel ?? guild.guildLevel, memberNum: guild.GuildMember ?? guild.guildMember } : undefined,
        petInfo: payload.petInfo ?? {},
        socialInfo: payload.socialinfo ?? payload.socialInfo ?? {},
      };
      br = null;
      cs = null;
    } else if (provider === "freefireinfo") {
      const base = (process.env.FF_FREEFIREINFO_BASE_URL ?? "https://freefireinfo-zy9l.onrender.com").replace(/\/$/, "");
      const profileUrl = new URL(base + "/api/v1/player-profile");
      profileUrl.searchParams.set("uid", uid.data);
      profileUrl.searchParams.set("server", region.data);
      const statsUrl = new URL(base + "/api/v1/player-stats");
      statsUrl.searchParams.set("uid", uid.data);
      statsUrl.searchParams.set("server", region.data);
      statsUrl.searchParams.set("gamemode", "br");
      statsUrl.searchParams.set("matchmode", "CAREER");
      const csUrl = new URL(base + "/api/v1/player-stats");
      csUrl.searchParams.set("uid", uid.data);
      csUrl.searchParams.set("server", region.data);
      csUrl.searchParams.set("gamemode", "cs");
      csUrl.searchParams.set("matchmode", "CAREER");
      const responses = await Promise.all([getJson(profileUrl), getJson(statsUrl), getJson(csUrl)]);
      profile = responses[0] as Record<string, unknown>;
      br = responses[1] as Record<string, unknown>;
      cs = responses[2] as Record<string, unknown>;
    } else if (provider === "community") {
      const base = (process.env.FF_API_BASE_URL ?? "https://developers.freefirecommunity.com/api/v1").replace(/\/$/, "");
      const key = process.env.FF_API_KEY;
      if (!key) return json({ error: "Free Fire Community API key is not configured." }, 503);
      const headers = { "x-api-key": key, "User-Agent": process.env.FF_API_USER_AGENT ?? "DropZone/0.1", Accept: "application/json" };
      const infoUrl = new URL(base + "/info");
      const apiRegion = region.data === "IND" ? "ind" : region.data === "BR" || region.data === "US" ? "br" : "sg";
      infoUrl.searchParams.set("region", apiRegion);
      infoUrl.searchParams.set("uid", uid.data);
      const statsUrl = new URL(base + "/stats");
      statsUrl.searchParams.set("region", apiRegion);
      statsUrl.searchParams.set("uid", uid.data);
      const responses = await Promise.all([
        fetch(infoUrl, { headers, signal: AbortSignal.timeout(15000), next: { revalidate: 600 } }),
        fetch(statsUrl, { headers, signal: AbortSignal.timeout(15000), next: { revalidate: 600 } }),
      ]);
      if (!responses[0].ok || !responses[1].ok) throw new Error("Free Fire Community API request failed.");
      profile = await responses[0].json() as Record<string, unknown>;
      br = await responses[1].json() as Record<string, unknown>;
    } else {
      return json({ error: "Unsupported FF_PROVIDER configuration." }, 500);
    }

    const basic = (profile.basicinfo ?? profile.basicInfo ?? profile) as Record<string, unknown>;
    const accountId = basic.accountid ?? basic.accountId;
    if ((typeof accountId !== "string" && typeof accountId !== "number") || String(accountId) !== uid.data) {
      throw new Error("Provider response identity did not match the requested player UID.");
    }
    const resolvedRegion = typeof basic.region === "string" ? basic.region.toUpperCase() : null;
    if (provider === "gameskinbo" && resolvedRegion && resolvedRegion !== region.data) {
      throw new Error("The provider resolved this UID to region " + resolvedRegion + ", not " + region.data + ".");
    }
    const nickname = typeof basic.nickname === "string" ? basic.nickname : null;
    const level = typeof basic.level === "number" ? basic.level : null;
    const guild = (profile.clanbasicinfo ?? profile.clanBasicInfo) as Record<string, unknown> | undefined;
    const guildId = guild && typeof guild.clanid === "string" ? guild.clanid : guild && typeof guild.clanId === "string" ? guild.clanId : null;
    const statsPayload = { br, cs };
    const fetchedAt = new Date().toISOString();

    if (sql) {
      try {
        await sql`
          INSERT INTO players (region, uid, nickname, level, guild_id, provider, profile_payload, stats_payload, fetched_at, updated_at)
          VALUES (${region.data}, ${uid.data}, ${nickname}, ${level}, ${guildId}, ${provider},
            ${JSON.stringify(profile)}::jsonb, ${JSON.stringify(statsPayload)}::jsonb, NOW(), NOW())
          ON CONFLICT (region, uid) DO UPDATE SET nickname = EXCLUDED.nickname, level = EXCLUDED.level,
            guild_id = EXCLUDED.guild_id, provider = EXCLUDED.provider, profile_payload = EXCLUDED.profile_payload,
            stats_payload = EXCLUDED.stats_payload, fetched_at = NOW(), updated_at = NOW()
        `;
        await sql`
          INSERT INTO player_snapshots (region, uid, provider, profile_payload, stats_payload)
          SELECT ${region.data}, ${uid.data}, ${provider}, ${JSON.stringify(profile)}::jsonb, ${JSON.stringify(statsPayload)}::jsonb
          WHERE NOT EXISTS (SELECT 1 FROM player_snapshots WHERE region = ${region.data} AND uid = ${uid.data}
            AND profile_payload = ${JSON.stringify(profile)}::jsonb AND stats_payload = ${JSON.stringify(statsPayload)}::jsonb)
        `;
      } catch (error) {
        storageConfigured = false;
        console.error("DropZone Neon write failed:", error instanceof Error ? error.message : "Unknown database error");
      }
    }

    return json({ success: true, provider, fetchedAt, cached: false, storageConfigured, profile, br, cs, warning });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown provider error";
    console.error("DropZone lookup failed:", message);
    if (staleRecord) {
      const stats = staleRecord.stats_payload as Record<string, unknown> | null;
      return json({
        success: true,
        provider: staleRecord.provider,
        fetchedAt: new Date(String(staleRecord.fetched_at)).toISOString(),
        cached: true,
        stale: true,
        storageConfigured,
        warning: "The provider is unavailable. Showing the last stored response.",
        profile: staleRecord.profile_payload,
        br: stats?.br ?? null,
        cs: stats?.cs ?? null,
      });
    }
    return json({ error: "Player data is temporarily unavailable.", message }, 502);
  }
}
