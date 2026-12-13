"use client";
import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw, ShieldAlert, Swords, UserRound, Activity } from "lucide-react";

type ApiResult = {
  success?: boolean; provider?: string; fetchedAt?: string; cached?: boolean; stale?: boolean; storageConfigured?: boolean;
  profile?: Record<string, unknown>; br?: Record<string, unknown>; cs?: Record<string, unknown>;
  error?: string; message?: string; warning?: string;
};
function pick(source: Record<string, unknown> | undefined, ...keys: string[]) {
  if (!source) return undefined;
  for (const key of keys) { const value = source[key]; if (value !== undefined && value !== null && value !== "") return value; }
  return undefined;
}
function show(value: unknown) {
  return typeof value === "number" ? value.toLocaleString("en-IN") : typeof value === "string" ? value : "—";
}
function Stat({ label, value }: { label: string; value: unknown }) {
  return <div className="stat-cell"><span>{label}</span><strong>{show(value)}</strong></div>;
}
export default function PlayerClient({ uid, region }: { uid: string; region: string }) {
  const [data, setData] = useState<ApiResult | null>(null);
  const [loading, setLoading] = useState(true);
  const load = useCallback(async () => {
    if (!/^\\d{5,15}$/.test(uid)) { setData({ error: "Enter a valid player UID containing 5–15 digits." }); setLoading(false); return; }
    setLoading(true);
    try {
      const response = await fetch("/api/players/" + encodeURIComponent(uid) + "?region=" + encodeURIComponent(region), { cache: "no-store" });
      const json = await response.json();
      setData(response.ok ? json : { error: json.error ?? "Player data is currently unavailable.", message: json.message });
    } catch { setData({ error: "Unable to reach DropZone. Please try again." }); }
    finally { setLoading(false); }
  }, [uid, region]);
  useEffect(() => { void load(); }, [load]);
  const profile = data?.profile;
  const basic = (profile?.basicinfo ?? profile?.basicInfo ?? profile) as Record<string, unknown> | undefined;
  const br = (data?.br?.data ?? data?.br) as Record<string, unknown> | undefined;
  const nickname = pick(basic, "nickname", "name");
  const level = pick(basic, "level");
  const brRank = pick(basic, "rank");
  const csRank = pick(basic, "csrank", "csRank");
  const brSolo = (br?.solostats ?? br?.soloStats ?? br?.brCareer_solo) as Record<string, unknown> | undefined;
  const brDuo = (br?.duostats ?? br?.duoStats ?? br?.brCareer_duo) as Record<string, unknown> | undefined;
  const brSquad = (br?.quadstats ?? br?.squadStats ?? br?.brCareer_squad) as Record<string, unknown> | undefined;
  return <section className="lookup-page section-wrap">
    <Link className="back-link" href="/"><ArrowLeft size={15} /> BACK TO DROPZONE</Link>
    <div className="lookup-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> PLAYER INTELLIGENCE / {region}</div><h1>PLAYER<br /><span>PROFILE.</span></h1></div><div className="lookup-uid"><span>PLAYER UID</span><strong>{uid || "—"}</strong></div></div>
    {loading ? <div className="state-panel"><div className="loader-ring" /><h2>Retrieving player data</h2><p>Checking the configured provider and DropZone records.</p></div> :
    data?.error ? <div className="state-panel error-state"><ShieldAlert size={30} /><h2>Player data unavailable</h2><p>{data.error}</p><small>{data.message}</small><button className="outline-button" onClick={() => void load()}><RefreshCw size={15} /> TRY AGAIN</button></div> :
    <>
      <div className="profile-banner"><div className="profile-avatar"><UserRound size={36} /></div><div className="profile-identity"><span>INDIA SERVER / PROVIDER RESPONSE</span><h2>{String(nickname ?? "Unknown player")}</h2><p>UID {uid} · Level {show(level)}</p></div><div className="profile-ranks"><div><span>BR RANK</span><strong>{show(brRank)}</strong></div><div><span>CS RANK</span><strong>{show(csRank)}</strong></div></div></div>
      <div className="data-meta"><span><i /> SOURCE: {data?.provider ?? "Configured provider"}</span><span>{data?.stale ? "STALE CACHED DATA" : data?.cached ? "CACHED RESPONSE" : "FRESH PROVIDER RESPONSE"}</span><span>{data?.storageConfigured ? "NEON STORAGE ACTIVE" : "LIVE LOOKUP / STORAGE PENDING"}</span><span>UPDATED {data?.fetchedAt ? new Date(data.fetchedAt).toLocaleString("en-IN") : "UNKNOWN"}</span></div>
      {data?.warning ? <p className="missing-data">{data.warning}</p> : null}
      <div className="stats-section-title"><div><Activity size={17} /><h3>BATTLE ROYALE / CAREER</h3></div><span>PROVIDER-SUPPORTED FIELDS</span></div>
      {[{ name: "SOLO", stats: brSolo }, { name: "DUO", stats: brDuo }, { name: "SQUAD", stats: brSquad }].map((mode) =>
        <section className="mode-panel" key={mode.name}><div className="mode-title"><Swords size={16} /><h4>{mode.name}</h4></div>
          {mode.stats ? <div className="stats-grid">
            <Stat label="GAMES" value={pick(mode.stats, "gamesplayed", "gamesPlayed", "matches")} />
            <Stat label="WINS" value={pick(mode.stats, "wins", "totalWins")} />
            <Stat label="KILLS" value={pick(mode.stats, "kills", "totalKills")} />
            <Stat label="HEADSHOT KILLS" value={pick((mode.stats.detailedstats ?? mode.stats.detailedStats) as Record<string, unknown>, "headshotKills")} />
          </div> : <p className="missing-data">This mode is not present in the provider response.</p>}
        </section>)}
      <div className="data-disclaimer">Statistics are shown only when returned by the configured source. A dash means the provider did not supply that field; it does not mean zero.</div>
      <div className="profile-actions"><Link href="/" className="outline-button"><ArrowLeft size={15} /> NEW SEARCH</Link><button className="outline-button" onClick={() => void load()}><RefreshCw size={15} /> REFRESH</button></div>
    </>}
    <div className="lookup-note">DropZone is an independent community project and is not affiliated with Garena.</div>
  </section>;
}
