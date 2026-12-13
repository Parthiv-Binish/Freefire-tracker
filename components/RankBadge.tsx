"use client";

import { useState } from "react";

const allowed = new Set(["bronze", "silver", "gold", "platinum", "diamond", "heroic", "elite-heroic", "master", "elite-master", "grandmaster"]);

export default function RankBadge({ tier, size = 88 }: { tier: string; size?: number }) {
  const slug = tier.toLowerCase().replace(/\s+/g, "-");
  const [failed, setFailed] = useState(false);
  if (!allowed.has(slug)) return <span className="dz-rank-fallback" style={{ width: size, height: size }} aria-label={tier}>{tier.slice(0, 2)}</span>;
  if (!failed) return <img src={"/api/rank-icon/" + slug} alt={tier + " rank"} width={size} height={size} loading="lazy" onError={() => setFailed(true)} style={{ width: size, height: size, objectFit: "contain" }} />;
  return <svg width={size} height={size} viewBox="0 0 100 110" role="img" aria-label={tier + " rank fallback"}>
    <defs><linearGradient id={"rank-" + slug} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#ffca58"/><stop offset="1" stopColor="#8a3c13"/></linearGradient></defs>
    <path d="M50 3 95 27v54L50 107 5 81V27Z" fill={"url(#rank-" + slug + ")"} />
    <path d="M50 12 87 32v44L50 97 13 76V32Z" fill="#101112" stroke="#fff" strokeOpacity=".3"/>
    <path d="m50 23 9 18 20 3-15 14 4 20-18-10-18 10 4-20-15-14 20-3Z" fill="#ffba48"/>
    <text x="50" y="93" textAnchor="middle" fill="#fff" fontSize="8" fontWeight="700">{tier.toUpperCase().slice(0, 11)}</text>
  </svg>;
}
