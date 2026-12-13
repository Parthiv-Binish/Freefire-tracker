import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Crosshair } from "lucide-react";
import Leaderboard from "@/components/Leaderboard";

export const metadata: Metadata = { title: "Leaderboards", description: "Explore DropZone tracked Free Fire BR and CS player rankings." };

export default function LeaderboardsPage() {
  return <><div className="dz-page-intro"><Link href="/" className="back-link"><ArrowLeft size={14}/> BACK TO DROPZONE</Link><span className="home-section-kicker">COMPETITIVE ARENA / INDIA</span><h1>THE <span>LEADERBOARDS.</span></h1><p>See how verified DropZone-tracked players rank in Battle Royale and Clash Squad. Rankings update from real stored profile data.</p></div><Leaderboard/></>;
}
