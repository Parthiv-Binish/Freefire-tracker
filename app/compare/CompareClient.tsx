"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { ArrowLeftRight, LoaderCircle, Search, ShieldAlert } from "lucide-react";

type Bag = Record<string, unknown>;
type Player = { uid: string; profile: Bag; provider?: string; fetchedAt?: string };
const get = (source: Bag, ...keys: string[]) => {
  for (const key of keys) if (source[key] !== undefined && source[key] !== null && source[key] !== "") return source[key];
  return null;
};
const fmt = (value: unknown) => value === null || value === undefined ? "—" : typeof value === "number" ? value.toLocaleString("en-IN") : String(value);

export default function CompareClient({ initialA, initialB, region }: { initialA: string; initialB: string; region: string }) {
  const [a, setA] = useState(initialA);
  const [b, setB] = useState(initialB);
  const [players, setPlayers] = useState<[Player | null, Player | null]>([null, null]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function compare(event: FormEvent) {
    event.preventDefault();
    if (!/^\d{5,15}$/.test(a) || !/^\d{5,15}$/.test(b)) { setError("Enter two valid UIDs containing 5–15 digits."); return; }
    if (a === b) { setError("Enter two different player UIDs."); return; }
    setLoading(true); setError(""); setPlayers([null, null]);
    try {
      const results = await Promise.all([a, b].map(async uid => {
        const response = await fetch("/api/players/" + encodeURIComponent(uid) + "?region=" + encodeURIComponent(region), { cache: "no-store" });
        const data = await response.json();
        if (!response.ok || !data.success || !data.profile) throw new Error(data.error ?? "A player profile could not be loaded.");
        return { uid, profile: data.profile as Bag, provider: data.provider as string | undefined, fetchedAt: data.fetchedAt as string | undefined };
      }));
      setPlayers(results as [Player, Player]);
      const query = new URLSearchParams({ a, b, region });
      history.replaceState(null, "", "/compare?" + query.toString());
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Comparison could not be completed.");
    } finally { setLoading(false); }
  }

  const rows = [
    ["Rank", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "rank", "brRank", "maxRank")],
    ["BR rank points", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "rankingPoints", "rankingpoints", "brRankPoint")],
    ["CS rank", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "csRank", "csrank", "csMaxRank")],
    ["CS rank points", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "csRankingPoints", "csrankingpoints", "csRankPoint")],
    ["Level", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "level", "accountlevel")],
    ["Likes", (p: Bag) => get((get(p, "basicInfo", "basicinfo") as Bag) ?? p, "liked", "likes", "accountlikes")],
    ["Guild", (p: Bag) => get((get(p, "clanBasicInfo", "clanbasicinfo") as Bag) ?? {}, "clanName", "clanname")],
  ];

  return <section className="dz-compare-content">
    <form className="dz-compare-form" onSubmit={compare}>
      <label><span>PLAYER ONE UID</span><input value={a} onChange={e => setA(e.target.value.replace(/\D/g, "").slice(0, 15))} inputMode="numeric" placeholder="Enter first UID" required /></label>
      <ArrowLeftRight size={20} />
      <label><span>PLAYER TWO UID</span><input value={b} onChange={e => setB(e.target.value.replace(/\D/g, "").slice(0, 15))} inputMode="numeric" placeholder="Enter second UID" required /></label>
      <button type="submit" disabled={loading}>{loading ? <LoaderCircle size={16} className="dz-spin"/> : <Search size={16}/>} COMPARE</button>
    </form>
    {error ? <div className="dz-compare-error"><ShieldAlert size={18}/>{error}</div> : null}
    {players[0] && players[1] ? <>
      <div className="dz-compare-players">{players.map((player, i) => {
        const basic = (get(player!.profile, "basicInfo", "basicinfo") as Bag) ?? player!.profile;
        return <article key={player!.uid}><small>PLAYER {i + 1} / {player!.uid}</small><h2>{fmt(get(basic, "nickname", "name"))}</h2><span>LEVEL {fmt(get(basic, "level", "accountlevel"))} · {player!.provider ?? "Provider"}</span><Link href={"/player?uid=" + player!.uid + "&region=" + region}>OPEN PROFILE ↗</Link></article>;
      })}</div>
      <section className="dz-compare-table"><header><strong>STATISTIC</strong><strong>{fmt(get(((get(players[0]!.profile, "basicInfo", "basicinfo") as Bag) ?? players[0]!.profile), "nickname", "name"))}</strong><strong>{fmt(get(((get(players[1]!.profile, "basicInfo", "basicinfo") as Bag) ?? players[1]!.profile), "nickname", "name"))}</strong></header>
        {rows.map(([label, getter]) => <div key={label as string}><span>{label as string}</span><b>{fmt((getter as (p: Bag) => unknown)(players[0]!.profile))}</b><b>{fmt((getter as (p: Bag) => unknown)(players[1]!.profile))}</b></div>)}
      </section>
      <p className="dz-compare-note">Values are read from two successful live API responses. No example accounts, simulated results or inferred match statistics are included.</p>
    </> : <div className="dz-compare-empty"><ArrowLeftRight size={28}/><strong>Two players. One comparison.</strong><p>Enter both UIDs to load their real profiles and rank data.</p></div>}
  </section>;
}
