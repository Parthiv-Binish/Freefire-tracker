import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import CompareClient from "./CompareClient";

export const metadata: Metadata = { title: "Compare Players", description: "Compare two real Free Fire player profiles and rank data." };

export default function ComparePage({ searchParams }: { searchParams: Promise<{ a?: string; b?: string; region?: string }> }) {
  return <ComparePageContent searchParams={searchParams} />;
}

async function ComparePageContent({ searchParams }: { searchParams: Promise<{ a?: string; b?: string; region?: string }> }) {
  const params = await searchParams;
  return <div className="dz-compare-page">
    <div className="dz-page-intro"><Link href="/" className="back-link"><ArrowLeft size={14}/> BACK TO DROPZONE</Link><span className="home-section-kicker">HEAD TO HEAD / PLAYER DATA</span><h1>COMPARE <span>PLAYERS.</span></h1><p>Compare live public profile and rank fields returned by the DropZone player API. Missing fields stay unavailable.</p></div>
    <CompareClient initialA={params.a ?? ""} initialB={params.b ?? ""} region={params.region ?? "IND"} />
  </div>;
}
