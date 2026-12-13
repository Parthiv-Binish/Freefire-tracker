"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Crown, RefreshCw, ShieldAlert, Trophy } from "lucide-react";

type Entry = Record<string, unknown>;
type Payload = { success?: boolean; source?: string; region?: string; mode?: string; updatedAt?: string; latencyMs?: number; entries?: Entry[]; error?: string };

function value(entry: Entry, ...keys: string[]) {
  for (const key of keys) if (entry[key] !== undefined && entry[key] !== null && entry[key] !== "") return entry[key];
  return "—";
}
function display(input: unknown) {
  if (typeof input === "number") return input.toLocaleString("en-IN");
  return String(input ?? "—");
}

export default function Leaderboard() {
  const [region, setRegion] = useState("ind");
  const [mode, setMode] = useState("br");
  const [payload, setPayload] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/leaderboard?region=" + region + "&mode=" + mode, { cache: "no-store" });
      const result = await response.json() as Payload;
      setPayload(response.ok ? result : { success: false, error: result.error ?? "Leaderboard unavailable." });
    } catch {
      setPayload({ success: false, error: "Unable to reach DropZone backend." });
    } finally {
      setLoading(false);
    }
  }, [region, mode]);

  useEffect(() => { void load(); }, [load]);

  const entries = payload?.entries ?? [];
  const topThree = entries.slice(0, 3);
  const rest = entries.slice(3, 10);

  return <section className="dz-leaderboard" id="leaderboards">
    <div className="dz-lb-heading">
      <div><span className="dz-eyebrow">THE COMPETITIVE SCENE / LIVE DATA</span><h2>TOP <em>PLAYERS.</em></h2><p>DropZone tracked players ranked by their latest stored BR or CS rank points. Not the official global Top 100.</p></div>
      <div className="dz-lb-controls">
        <label><span>REGION</span><select value={region} onChange={e => setRegion(e.target.value)}><option value="ind">INDIA</option><option value="br">BRAZIL</option></select></label>
        <div className="dz-mode-switch"><button className={mode === "rank" ? "selected" : ""} onClick={() => setMode("br")}>BATTLE ROYALE</button><button className={mode === "pass" ? "selected" : ""} onClick={() => setMode("cs")}>CLASH SQUAD</button></div>
      </div>
    </div>
    {loading ? <div className="dz-lb-state"><div className="dz-spinner"/><span>FETCHING REGIONAL RANKINGS</span></div> : payload?.success && entries.length ? <>
      <div className="dz-lb-status"><span><i/> PROVIDER ONLINE</span><span>{payload.source}</span><span>{payload.region} / {mode.toUpperCase()}</span><span>{payload.latencyMs} MS</span><button onClick={() => void load()} aria-label="Refresh leaderboard"><RefreshCw size={13}/></button></div>
      <div className="dz-podium">
        {topThree.map((entry, index) => <article className={"dz-podium-card place-" + (index + 1)} key={String(value(entry, "playerId", "player_id", "nickname"))}>
          <div className="dz-podium-crown">{index === 0 ? <Crown size={20}/> : <Trophy size={17}/>}</div>
          <span className="dz-podium-rank">#{display(value(entry, "playerPosition", "position"))}</span>
          <Link href={"/player?uid=" + encodeURIComponent(String(value(entry, "playerId", "player_id"))) + "&region=" + region.toUpperCase()}>{display(value(entry, "playerNickname", "nickname", "name"))}</Link>
          <small>{mode === "cs" ? "CS RANK POINTS" : "BR RANK POINTS"}</small>
          <b>{display(value(entry, "playerPoints", "passLevel", "points", "player_points"))}</b>
          <span className="dz-podium-region">{display(value(entry, "region"))}</span>
        </article>)}
      </div>
      <div className="dz-lb-table">
        <div className="dz-lb-table-head"><span>RANK</span><span>PLAYER</span><span>PLAYER UID</span><span>{mode === "cs" ? "CS POINTS" : "BR POINTS"}</span><span>REGION</span></div>
        {rest.map((entry, index) => <div className="dz-lb-row" key={String(value(entry, "playerId", "player_id", "nickname"))}>
          <strong>#{display(value(entry, "playerPosition", "position") === "—" ? index + 4 : value(entry, "playerPosition", "position"))}</strong>
          <span><Link href={"/player?uid=" + encodeURIComponent(String(value(entry, "playerId", "player_id"))) + "&region=" + region.toUpperCase()}>{display(value(entry, "playerNickname", "nickname", "name"))}</Link></span>
          <span>{display(value(entry, "playerId", "player_id"))}</span>
          <b>{display(value(entry, "playerPoints", "passLevel", "points", "player_points"))}</b>
          <span>{display(value(entry, "region"))}</span>
        </div>)}
      </div>
      <p className="dz-lb-footnote">This list contains only accounts DropZone has successfully tracked; it is not a global Garena leaderboard. Provider timestamp: {payload.updatedAt ? new Date(payload.updatedAt).toLocaleString("en-IN") : "not supplied by source"}. This is a third-party community feed, not an official Garena ranking. Data may be unavailable or delayed.</p>
    </> : payload?.success && entries.length === 0 ? <div className="dz-lb-error"><Trophy size={25}/><strong>No tracked players yet</strong><p>Look up a player UID to add a verified profile to DropZone. Rankings will appear here after the database is connected and players have been tracked.</p></div> : <div className="dz-lb-error"><ShieldAlert size={25}/><strong>Leaderboard data unavailable</strong><p>{payload?.error ?? "The provider returned no ranking entries."}</p><small>We will not replace missing rankings with sample players.</small><button onClick={() => void load()}><RefreshCw size={13}/> RETRY</button></div>}
    <a className="dz-lb-more" href="https://github.com/Parthiv-Binish/Freefire-tracker/blob/main/docs/API-STUDY-2026-12.md" target="_blank" rel="noreferrer">LEADERBOARD DATA NOTES <ArrowUpRight size={14}/></a>
  </section>;
}
