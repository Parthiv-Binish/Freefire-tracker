import type { Metadata } from "next";
import PlayerClient from "./PlayerClient";

export const metadata: Metadata = { title: "Player Lookup", description: "Look up a Free Fire player profile and supported career statistics." };

export default async function PlayerPage({ searchParams }: { searchParams: Promise<{ uid?: string; region?: string }> }) {
  const params = await searchParams;
  return <PlayerClient uid={params.uid ?? ""} region={params.region ?? "IND"} />;
}
