import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Shield, Trophy, Crown, Flame } from "lucide-react";

export const metadata: Metadata = { title: "Rank Explorer", description: "Explore Free Fire competitive rank tiers and player progression." };
const tiers = [
  { name: "BRONZE", tone: "bronze", note: "The first steps into ranked competition.", icon: Shield },
  { name: "SILVER", tone: "silver", note: "Building consistency across matches.", icon: Shield },
  { name: "GOLD", tone: "gold", note: "A stronger competitive foundation.", icon: Trophy },
  { name: "PLATINUM", tone: "platinum", note: "Sharper rotations and team play.", icon: Trophy },
  { name: "DIAMOND", tone: "diamond", note: "High-level ranked competition.", icon: Crown },
  { name: "HEROIC", tone: "heroic", note: "A mark of elite ranked performance.", icon: Flame },
  { name: "MASTER", tone: "master", note: "Among the strongest competitors.", icon: Crown },
  { name: "GRANDMASTER", tone: "grandmaster", note: "The pinnacle of ranked ambition.", icon: Crown },
];
export default function RanksPage() {
  return <main className="dz-ranks-page"><div className="dz-page-intro"><Link href="/" className="back-link"><ArrowLeft size={14}/> BACK TO DROPZONE</Link><span className="home-section-kicker">RANK INTELLIGENCE / BR TIERS</span><h1>CLIMB THE <span>RANKS.</span></h1><p>Explore the competitive rank ladder. Your player profile displays the rank and points returned by the connected data provider.</p></div><div className="dz-rank-grid">{tiers.map((tier,index)=>{const Icon=tier.icon;return <article className={"dz-rank-card tier-"+tier.tone} key={tier.name}><div className="dz-rank-art"><span>0{index+1}</span><Icon size={35}/></div><div><small>RANK TIER / {index+1}</small><h2>{tier.name}</h2><p>{tier.note}</p></div></article>})}</div><p className="dz-rank-note">Rank artwork and point thresholds can vary by game season and mode. DropZone avoids displaying unsupported threshold values.</p></main>;
}
