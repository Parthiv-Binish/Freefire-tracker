import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Search } from "lucide-react";
import PlayerClient from "./PlayerClient";

export const metadata: Metadata = { title: "Player Lookup", description: "Look up a Free Fire player profile and supported career statistics." };

export default async function PlayerPage({ searchParams }: { searchParams: Promise<{ uid?: string; region?: string }> }) {
  const params = await searchParams;
  if (!params.uid) return <section className="tracker-wrap"><Link href="/" className="back-link"><ArrowLeft size={14}/> BACK TO DROPZONE</Link><div className="tracker-loading"><Search size={30}/><h2>Find a Free Fire player</h2><p>Enter a UID to load the real public profile, BR/CS rank data and available career stats.</p><form action="/player" method="get" className="dz-player-lookup-form"><input name="uid" inputMode="numeric" pattern="[0-9]{5,15}" minLength={5} maxLength={15} placeholder="Enter player UID" aria-label="Player UID" required/><input type="hidden" name="region" value={params.region ?? "IND"}/><button type="submit">TRACK PLAYER</button></form></div></section>;
  return <PlayerClient uid={params.uid} region={params.region ?? "IND"} />;
}
