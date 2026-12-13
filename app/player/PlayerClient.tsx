"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Activity, ArrowLeft, BadgeCheck, CalendarClock, Crosshair, RefreshCw, ShieldAlert, Swords, Target, Trophy, UserRound } from "lucide-react";
import RankBadge from "@/components/RankBadge";

type Bag = Record<string, unknown>;
type ApiResult = {
  success?: boolean; provider?: string; fetchedAt?: string; cached?: boolean; stale?: boolean; storageConfigured?: boolean;
  profile?: Bag; br?: Bag; cs?: Bag; error?: string; message?: string; warning?: string;
};
type Mode = { name: string; data?: Bag };
type HistoryPoint = { capturedAt: string; brPoints: number | null; csPoints: number | null; level: number | null };
type HistoryResult = { success?: boolean; points?: HistoryPoint[]; message?: string };

function pick(source: Bag | undefined, ...keys: string[]): unknown {
  if (!source) return undefined;
  for (const key of keys) {
    const value = source[key];
    if (value !== undefined && value !== null && value !== "") return value;
  }
  return undefined;
}
function bag(value: unknown): Bag | undefined {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Bag : undefined;
}
function num(value: unknown): number | undefined {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim() && Number.isFinite(Number(value))) return Number(value);
  return undefined;
}
function fmt(value: unknown): string {
  const n = num(value);
  if (n !== undefined) return n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
  return typeof value === "string" ? value : "—";
}
function dateFmt(value: unknown): string {
  const timestamp = num(value);
  if (timestamp !== undefined) return new Date(timestamp > 1000000000000 ? timestamp : timestamp * 1000).toLocaleDateString("en-IN");
  return typeof value === "string" ? value : "—";
}
function pct(value: number | undefined): string {
  return value === undefined ? "—" : value.toFixed(1) + "%";
}
function brRankName(points: number | undefined): string | undefined {
  if (points === undefined) return undefined;
  if (points >= 6001) return "Master";
  if (points >= 3201) return "Heroic";
  if (points >= 2301) return "Diamond";
  if (points >= 1801) return "Platinum";
  if (points >= 1301) return "Gold";
  if (points >= 1001) return "Silver";
  if (points >= 700) return "Bronze";
  return undefined;
}
function csRankName(stars: number | undefined): string | undefined {
  if (stars === undefined) return undefined;
  if (stars >= 157) return "Grandmaster";
  if (stars >= 132) return "Master";
  if (stars >= 107) return "Elite Heroic";
  if (stars >= 82) return "Heroic";
  if (stars >= 37) return "Diamond";
  if (stars >= 17) return "Platinum";
  if (stars >= 1) return "Gold";
  return "Silver III";
}
function RankHistory({ points, mode }: { points: HistoryPoint[]; mode: "BR" | "CS" }) {
  const key = mode === "BR" ? "brPoints" : "csPoints";
  const usable = points.filter((point) => point[key] !== null);
  if (usable.length < 2) {
    return <section className="tracker-history"><div className="tracker-section-head"><div><Activity size={17} /><h3>RANK PROGRESSION <span>/ {mode}</span></h3></div><span>DATABASE SNAPSHOTS</span></div><div className="tracker-empty"><Activity size={22} /><strong>Progression tracking has started.</strong><p>{usable.length === 1 ? "DropZone has one recorded rank snapshot. Check again after your next profile refresh." : "DropZone will chart real rank changes as it records new profile snapshots. No historical rank data is fabricated."}</p></div></section>;
  }
  const values = usable.map((point) => point[key] as number);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const spread = Math.max(1, max - min);
  const coords = values.map((value, index) => {
    const x = 18 + (index / Math.max(1, values.length - 1)) * 604;
    const y = 128 - ((value - min) / spread) * 94;
    return { x, y, value, date: new Date(usable[index].capturedAt).toLocaleDateString("en-IN", { day: "2-digit", month: "short" }) };
  });
  const line = coords.map((point) => point.x + "," + point.y).join(" ");
  const area = "18,132 " + line + " 622,132";
  return <section className="tracker-history"><div className="tracker-section-head"><div><Activity size={17} /><h3>RANK PROGRESSION <span>/ {mode}</span></h3></div><span>{usable.length} RECORDED SNAPSHOTS</span></div><div className="tracker-history-chart"><div className="tracker-history-summary"><strong>{fmt(values[values.length - 1])}</strong><span>Latest {mode === "BR" ? "rank points" : "rank stars"}</span><small>{values[values.length - 1] - values[0] >= 0 ? "+" : ""}{fmt(values[values.length - 1] - values[0])} since first snapshot</small></div><svg viewBox="0 0 640 150" role="img" aria-label={mode + " rank progression from recorded player snapshots"}><defs><linearGradient id="rank-area" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#ff7a1a" stopOpacity=".28" /><stop offset="100%" stopColor="#ff7a1a" stopOpacity="0" /></linearGradient></defs><path d={"M " + area.split(" ").join(" L ") + " Z"} fill="url(#rank-area)" /><line x1="18" y1="34" x2="622" y2="34" className="tracker-chart-gridline" /><line x1="18" y1="81" x2="622" y2="81" className="tracker-chart-gridline" /><line x1="18" y1="128" x2="622" y2="128" className="tracker-chart-gridline" /><polyline points={line} fill="none" stroke="#ff7a1a" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />{coords.map((point, index) => <circle key={usable[index].capturedAt} cx={point.x} cy={point.y} r="4" fill="#ff7a1a" stroke="#151515" strokeWidth="2"><title>{point.date}: {fmt(point.value)}</title></circle>)}</svg><div className="tracker-history-dates"><span>{coords[0].date}</span><span>{coords[coords.length - 1].date}</span></div></div></section>;
}

function StatCard({ label, value, detail, icon: Icon }: { label: string; value: string; detail?: string; icon: typeof Target }) {
  return <article className="tracker-stat"><div className="tracker-stat-top"><span>{label}</span><Icon size={15} /></div><strong>{value}</strong>{detail ? <small>{detail}</small> : null}</article>;
}
function modeStats(source: Bag | undefined, names: string[]): Mode[] {
  const root = bag(source?.data) ?? source;
  return names.map((name) => {
    const key = name.toLowerCase();
    const data = bag(pick(root, key + "stats", key + "Stats", "brCareer_" + key, key === "squad" ? "quadstats" : "none"));
    return { name, data };
  });
}
function getDetail(source: Bag | undefined): Bag | undefined {
  return bag(pick(source, "detailedstats", "detailedStats", "stats"));
}
function metric(source: Bag | undefined, ...keys: string[]): unknown {
  const detail = getDetail(source);
  return pick(source, ...keys) ?? pick(detail, ...keys);
}

export default function PlayerClient({ uid, region }: { uid: string; region: string }) {
  const [data, setData] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"BR" | "CS">("BR");
  const [history, setHistory] = useState<HistoryPoint[]>([]);

  const load = useCallback(async () => {
    if (!/^\d{5,15}$/.test(uid)) {
      setData({ error: "Enter a valid player UID containing 5–15 digits." });
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const response = await fetch("/api/players/" + encodeURIComponent(uid) + "?region=" + encodeURIComponent(region), { cache: "no-store" });
      const result = await response.json() as ApiResult;
      setData(response.ok ? result : { error: result.error ?? "Player data is currently unavailable.", message: result.message });
      try {
        const historyResponse = await fetch("/api/players/" + encodeURIComponent(uid) + "/history?region=" + encodeURIComponent(region), { cache: "no-store" });
        const historyResult = await historyResponse.json() as HistoryResult;
        setHistory(historyResponse.ok && historyResult.success ? historyResult.points ?? [] : []);
      } catch {
        setHistory([]);
      }
    } catch {
      setData({ error: "Unable to reach DropZone. Please try again." });
    } finally {
      setLoading(false);
    }
  }, [uid, region]);

  useEffect(() => { void load(); }, [load]);

  const profile = data?.profile;
  const basic = bag(pick(profile, "basicinfo", "basicInfo")) ?? profile;
  const clan = bag(pick(profile, "clanbasicinfo", "clanBasicInfo"));
  const pet = bag(pick(profile, "petInfo", "petinfo"));
  const credit = bag(pick(profile, "creditScoreInfo", "creditScoreinfo"));
  const guildLeader = bag(pick(profile, "clanLeaderInfo", "guildOwnerInfo"));
  const profileInfo = bag(pick(profile, "profileInfo", "profileinfo"));
  const avatarId = pick(basic, "headPic", "headpic", "avatarId", "avatarid") ?? pick(profileInfo, "avatarId", "avatarid");
  const clothesValue = pick(profileInfo, "clothes");
  const clothes = Array.isArray(clothesValue) ? clothesValue : bag(clothesValue) && Array.isArray(bag(clothesValue)?.ids) ? bag(clothesValue)?.ids as unknown[] : [];
  const weaponSkins = pick(basic, "weaponskinshows", "weaponSkinShows");
  const weaponItems = pick(profileInfo, "weapons");
  const assetIds = [...clothes, ...(Array.isArray(weaponItems) ? weaponItems : []), ...(clothes.length ? [] : Array.isArray(weaponSkins) ? weaponSkins : [])];
  const br = data?.br;
  const cs = data?.cs;
  const selected = tab === "BR" ? br : cs;
  const modes = useMemo(() => modeStats(selected, ["Solo", "Duo", "Squad"]), [selected]);
  const nickname = pick(basic, "nickname", "name");
  const level = pick(basic, "level", "accountlevel");
  const likes = pick(basic, "liked", "likes", "accountlikes");
  const guildName = pick(clan, "clanname", "clanName", "name");
  const guildLevel = pick(clan, "clanLevel", "guildLevel");
  const guildMembers = pick(clan, "memberNum", "guildMember");
  const seasonId = pick(basic, "seasonId", "seasonid");
  const accountCreated = pick(basic, "createTime", "createAt", "accountCreateTime");
  const lastLogin = pick(basic, "lastLogin", "lastLoginAt", "accountLastLogin");
  const petName = pick(pet, "name", "petName");
  const petLevel = pick(pet, "level", "petLevel");
  const creditScore = pick(credit, "creditScore");
  const brPoints = num(pick(basic, "rankingpoints", "rankingPoints", "brRankPoint"));
  const csPoints = num(pick(basic, "csrankingpoints", "csRankingPoints", "csRankPoint"));
  const rank = tab === "BR" ? brRankName(brPoints) ?? fmt(pick(basic, "rank", "brRank")) : csRankName(csPoints) ?? fmt(pick(basic, "csrank", "csRank"));
  const rankPoints = tab === "BR" ? brPoints : csPoints;

  const allStats = modes.flatMap((m) => m.data ? [m.data] : []);
  const totalGames = allStats.reduce((sum, s) => sum + (num(metric(s, "gamesplayed", "gamesPlayed", "matchesPlayed", "matches")) ?? 0), 0);
  const totalWins = allStats.reduce((sum, s) => sum + (num(metric(s, "wins", "totalWins")) ?? 0), 0);
  const totalKills = allStats.reduce((sum, s) => sum + (num(metric(s, "kills", "totalKills")) ?? 0), 0);
  const totalDeaths = allStats.reduce((sum, s) => sum + (num(metric(s, "deaths", "totalDeaths")) ?? 0), 0);
  const hasGames = allStats.some((s) => num(metric(s, "gamesplayed", "gamesPlayed", "matchesPlayed", "matches")) !== undefined);
  const hasKills = allStats.some((s) => num(metric(s, "kills", "totalKills")) !== undefined);
  const kd = hasKills && totalDeaths > 0 ? totalKills / totalDeaths : undefined;
  const winRate = hasGames && totalGames > 0 && allStats.some((s) => num(metric(s, "wins", "totalWins")) !== undefined) ? totalWins / totalGames * 100 : undefined;
  const hasStats = allStats.length > 0;

  if (loading) return <section className="tracker-wrap"><div className="tracker-loading"><div className="loader-ring" /><h2>Loading player intelligence</h2><p>Fetching the latest public profile and career statistics.</p></div></section>;
  if (data?.error || !data?.success) return <section className="tracker-wrap"><Link href="/" className="back-link"><ArrowLeft size={15} /> BACK TO DROPZONE</Link><div className="tracker-loading error-state"><ShieldAlert size={32} /><h2>Player data unavailable</h2><p>{data?.error ?? "The provider did not return a valid player profile."}</p><small>{data?.message}</small>{data?.error?.includes("GamesKinbo free API key") ? <a className="tracker-refresh" href="https://api.gameskinbo.com/login" target="_blank" rel="noreferrer">GET FREE API KEY</a> : null}<button className="tracker-refresh" onClick={() => void load()}><RefreshCw size={15} /> TRY AGAIN</button><p className="provider-note">If this continues, the community data provider may be offline or rate-limited. No sample stats are displayed.</p></div></section>;

  return (
    <section className="tracker-wrap">
      <div className="tracker-breadcrumb"><Link href="/"><ArrowLeft size={14} /> DROPZONE</Link><span>/</span><span>PLAYER PROFILE</span><button onClick={() => void load()} aria-label="Refresh player data"><RefreshCw size={14} /> REFRESH</button></div>

      <header className="tracker-player-hero">
        <div className="tracker-avatar">{typeof avatarId === "string" || typeof avatarId === "number" ? <img src={"https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/" + String(avatarId) + ".png"} alt="Free Fire player avatar" onError={(event) => { if (event.currentTarget.dataset.fallback !== "1") { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/api/assets/" + String(avatarId); } else { event.currentTarget.style.display = "none"; } }} /> : <UserRound size={42} />}</div>
        <div className="tracker-player-main">
          <div className="tracker-kicker"><BadgeCheck size={13} /> FREE FIRE PLAYER <span className="region-pill">{region}</span></div>
          <h1>{String(nickname ?? "Unknown player")}</h1>
          <div className="tracker-player-meta"><span>UID {uid}</span><span>LEVEL {fmt(level)}</span>{likes !== undefined ? <span>{fmt(likes)} LIKES</span> : null}{guildName ? <span>GUILD {String(guildName)}</span> : null}</div>
        </div>
        <div className="tracker-rank-box"><RankBadge tier={String(rank)} size={68}/><span>{tab} RANK</span><strong>{fmt(rank)}</strong><small>{rankPoints !== undefined ? fmt(rankPoints) + (tab === "CS" ? " RANK STARS" : " RANK POINTS") : "RANK DATA NOT PROVIDED"}</small></div>
      </header>

      <div className="tracker-data-line"><span><i /> LIVE PROVIDER DATA</span><span>{data.provider ?? "Community API"}</span><span>{data.stale ? "STALE CACHE" : data.cached ? "CACHED" : "LATEST RESPONSE"}</span><span>UPDATED {data.fetchedAt ? new Date(data.fetchedAt).toLocaleString("en-IN") : "TIME UNKNOWN"}</span></div>
      {data.warning ? <div className="tracker-warning">{data.warning}</div> : null}{data.provider === "gameskinbo" && !data.br ? <div className="tracker-warning">GamesKinbo provides live profile and BR/CS rank points. DropZone tracks rank progression from successful profile snapshots. Career match totals and match history are not supplied by this provider.</div> : null}{data.provider === "nftoken" ? <div className="tracker-warning">Limited no-key profile source. Career statistics and ranked history require a verified stats API connection.</div> : null}

      {assetIds.length > 0 ? <section className="tracker-equipment"><div className="tracker-section-head"><div><Crosshair size={17} /><h3>PLAYER LOADOUT <span>/ EQUIPPED ITEMS</span></h3></div><span>PROVIDER ASSETS</span></div><div className="tracker-equipment-grid">{assetIds.slice(0, 6).map((item, index) => <div className="tracker-equipment-item" key={String(item) + index}><img src={"https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/" + String(item) + ".png"} alt={"Free Fire equipped item " + (index + 1)} loading="lazy" onError={(event) => { if (event.currentTarget.dataset.fallback !== "1") { event.currentTarget.dataset.fallback = "1"; event.currentTarget.src = "/api/assets/" + String(item); } else { event.currentTarget.parentElement?.classList.add("asset-unavailable"); event.currentTarget.style.display = "none"; } }} /><span>ITEM {index + 1}</span></div>)}</div></section> : null}

      {(guildName || petLevel !== undefined || seasonId !== undefined || accountCreated !== undefined || lastLogin !== undefined || creditScore !== undefined) ? <section className="tracker-details"><div className="tracker-section-head"><div><BadgeCheck size={17} /><h3>ACCOUNT INTELLIGENCE <span>/ PROFILE DETAILS</span></h3></div><span>PUBLIC PROFILE DATA</span></div><div className="tracker-details-grid">
        {guildName ? <article className="tracker-detail-card"><span>GUILD</span><strong>{String(guildName)}</strong><div><small>LEVEL</small><b>{fmt(guildLevel)}</b></div><div><small>MEMBERS</small><b>{fmt(guildMembers)}</b></div>{guildLeader ? <p>LEADER: {String(pick(guildLeader, "nickname", "name") ?? "—")}</p> : null}</article> : null}
        {petLevel !== undefined || petName ? <article className="tracker-detail-card"><span>ACTIVE PET</span><strong>{String(petName ?? "Pet equipped")}</strong><div><small>LEVEL</small><b>{fmt(petLevel)}</b></div><div><small>EXPERIENCE</small><b>{fmt(pick(pet, "exp"))}</b></div></article> : null}
        {seasonId !== undefined || accountCreated !== undefined || lastLogin !== undefined || creditScore !== undefined ? <article className="tracker-detail-card"><span>ACCOUNT</span><strong>Season {fmt(seasonId)}</strong><div><small>CREATED</small><b>{dateFmt(accountCreated)}</b></div><div><small>LAST LOGIN</small><b>{dateFmt(lastLogin)}</b></div><div><small>CREDIT SCORE</small><b>{fmt(creditScore)}</b></div></article> : null}
      </div></section> : null}

      <div className="tracker-overview-heading"><div><span className="tracker-kicker">PLAYER OVERVIEW</span><h2>{data.provider === "gameskinbo" ? "Competitive standing" : "Career performance"}</h2></div><div className="tracker-tabs" role="tablist" aria-label="Game mode"><button className={tab === "BR" ? "active" : ""} onClick={() => setTab("BR")}>BATTLE ROYALE</button><button className={tab === "CS" ? "active" : ""} onClick={() => setTab("CS")}>CLASH SQUAD</button></div></div>

      {data.provider === "gameskinbo" && !hasStats ? <div className="tracker-stat-grid">
        <StatCard label="BR RANK POINTS" value={fmt(brPoints)} detail={brRankName(brPoints) ?? "Rank tier unavailable"} icon={Trophy} />
        <StatCard label="CS RANK STARS" value={fmt(csPoints)} detail={csRankName(csPoints) ?? "Rank tier unavailable"} icon={Trophy} />
        <StatCard label="ACCOUNT LEVEL" value={fmt(level)} detail="Player level" icon={Activity} />
        <StatCard label="LIKES" value={fmt(likes)} detail="Community likes" icon={Target} />
      </div> : <div className="tracker-stat-grid">
        <StatCard label="MATCHES" value={hasGames ? fmt(totalGames) : "—"} detail="Career total across available modes" icon={Activity} />
        <StatCard label="WINS" value={allStats.some(s => metric(s, "wins", "totalWins") !== undefined) ? fmt(totalWins) : "—"} detail={pct(winRate) + " win rate"} icon={Trophy} />
        <StatCard label="KILLS" value={hasKills ? fmt(totalKills) : "—"} detail="Career eliminations" icon={Crosshair} />
        <StatCard label="K/D RATIO" value={kd !== undefined ? kd.toFixed(2) : "—"} detail={totalDeaths ? fmt(totalDeaths) + " deaths" : "Deaths not provided"} icon={Target} />
      </div>}

      <RankHistory points={history} mode={tab} />

      <div className="tracker-section-head"><div><Swords size={17} /><h3>{tab === "BR" ? "BATTLE ROYALE" : "CLASH SQUAD"} <span>/ {data.provider === "gameskinbo" ? "RANK DATA" : "CAREER MODES"}</span></h3></div><span>{data.provider === "gameskinbo" ? "RANK POINTS / STARS" : "SOLO · DUO · SQUAD"}</span></div>
      {data.provider === "gameskinbo" && !hasStats ? <div className="tracker-empty"><Activity size={22} /><strong>{tab === "CS" ? "CS career match statistics are not provided by the configured API." : "BR career statistics are not configured yet."}</strong><p>{tab === "CS" ? "DropZone still shows your actual CS rank points and stars above. It will not invent kills, wins or K/D." : "Career match statistics are not available from the configured free profile provider. DropZone will track rank progression from real profile snapshots."}</p></div> : hasStats ? <div className="tracker-mode-grid">{modes.map((mode) => {
        const s = mode.data;
        const games = metric(s, "gamesplayed", "gamesPlayed", "matchesPlayed", "matches");
        const wins = metric(s, "wins", "totalWins");
        const kills = metric(s, "kills", "totalKills");
        const deaths = metric(s, "deaths", "totalDeaths");
        const detail = getDetail(s);
        return <article className="tracker-mode-card" key={mode.name}><div className="tracker-mode-title"><span>{mode.name}</span><small>{games !== undefined ? fmt(games) + " MATCHES" : "CAREER"}</small></div><div className="tracker-mode-values"><div><small>WINS</small><strong>{fmt(wins)}</strong></div><div><small>KILLS</small><strong>{fmt(kills)}</strong></div><div><small>DEATHS</small><strong>{fmt(deaths)}</strong></div><div><small>HEADSHOT KILLS</small><strong>{fmt(metric(s, "headshotKills"))}</strong></div></div>{detail && metric(detail, "damage") !== undefined ? <div className="tracker-mode-footer"><span>CAREER DAMAGE</span><strong>{fmt(metric(detail, "damage"))}</strong></div> : null}</article>;
      })}</div> : <div className="tracker-empty"><Activity size={22} /><strong>{tab === "CS" ? "Clash Squad stats are not available from this provider." : "Career mode breakdown is not available."}</strong><p>Switch modes or try again later. DropZone only displays fields returned by the data source.</p></div>}

      <div className="tracker-profile-footer"><div><CalendarClock size={15} /> HISTORY STARTS WHEN DROPZONE FIRST RECORDS YOUR PROFILE.</div><div>{data.storageConfigured ? "DATABASE CONNECTED" : "DATABASE HISTORY NOT ENABLED"}</div></div>
      <p className="tracker-disclaimer">Independent community tracker. Not affiliated with Garena. Some Free Fire data endpoints are unofficial and may be unavailable. A dash means the provider did not supply that statistic.</p>
    </section>
  );
}
