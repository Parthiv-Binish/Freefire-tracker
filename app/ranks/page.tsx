import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import RankBadge from "@/components/RankBadge";

export const metadata: Metadata = { title: "Rank Explorer", description: "Explore Free Fire competitive rank tiers and player progression." };
const tiers = [
  { name: "Bronze", tone: "bronze", note: "The first steps into ranked competition." },
  { name: "Silver", tone: "silver", note: "Building consistency across matches." },
  { name: "Gold", tone: "gold", note: "A stronger competitive foundation." },
  { name: "Platinum", tone: "platinum", note: "Sharper rotations and team play." },
  { name: "Diamond", tone: "diamond", note: "High-level ranked competition." },
  { name: "Heroic", tone: "heroic", note: "A mark of elite ranked performance." },
  { name: "Elite Heroic", tone: "elite-heroic", note: "Advanced progression within Heroic." },
  { name: "Master", tone: "master", note: "Among the strongest competitors." },
  { name: "Elite Master", tone: "elite-master", note: "A higher competitive tier." },
  { name: "Grandmaster", tone: "grandmaster", note: "The pinnacle of ranked ambition." },
];
export default function RanksPage() {
  return <div className="dz-ranks-page"><div className="dz-page-intro"><Link href="/" className="back-link"><ArrowLeft size={14}/> BACK TO DROPZONE</Link><span className="home-section-kicker">RANK INTELLIGENCE / BR & CS TIERS</span><h1>CLIMB THE <span>RANKS.</span></h1><p>Rank artwork is requested through DropZone&apos;s server-side image proxy. Built-in SVG badges remain available when the artwork provider is not configured.</p></div><div className="dz-rank-grid">{tiers.map((tier,index)=><article className={"dz-rank-card tier-"+tier.tone} key={tier.name}><div className="dz-rank-art"><span>0{index+1}</span><RankBadge tier={tier.name} size={92}/></div><div><small>RANK TIER / {index+1}</small><h2>{tier.name.toUpperCase()}</h2><p>{tier.note}</p></div></article>)}</div><p className="dz-rank-note">Rank artwork and point thresholds can vary by game season and mode. DropZone avoids displaying unsupported threshold values.</p></div>;
}
