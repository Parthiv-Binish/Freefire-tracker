import Link from "next/link";
import { Activity, ArrowRight, BarChart3, Crosshair, Search, ShieldCheck, Swords, Trophy, Users } from "lucide-react";
import Leaderboard from "@/components/Leaderboard";

export default function HomePage() {
  return <div className="home-tracker">
    <section id="top" className="home-hero">
      <div className="home-hero-inner">
        <div className="home-kicker"><span className="live-pulse" /> FREE FIRE PLAYER TRACKER <span className="home-region">INDIA / IND</span></div>
        <h1>TRACK YOUR<br /><span>FREE FIRE RANK.</span></h1>
        <p>BR and CS rank, player profile, progress and tracked-player leaderboard. Real data from your UID—no sample stats.</p>
        <form action="/player" method="get" className="home-search">
          <Search size={20} />
          <input name="uid" inputMode="numeric" pattern="[0-9]{5,15}" minLength={5} maxLength={15} placeholder="Enter your Free Fire UID" aria-label="Free Fire player UID" required />
          <input type="hidden" name="region" value="IND" />
          <button type="submit">TRACK PLAYER <ArrowRight size={17} /></button>
        </form>
        <div className="home-search-note"><ShieldCheck size={13} /> No login required · Public profile lookup · No invented stats</div>
      </div>
      <div className="home-hero-graphic" aria-hidden="true"><div className="graphic-ring ring-a" /><div className="graphic-ring ring-b" /><div className="graphic-center"><img src="https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/102000038.png" alt="" /><span>PLAYER</span></div><img className="graphic-item graphic-item-a" src="https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/214053001.png" alt="" /><img className="graphic-item graphic-item-b" src="https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/907193902.png" alt="" /><span className="graphic-code">DZ / PLAYER INTELLIGENCE</span><span className="graphic-coord">IND<br />01—FF</span><div className="graphic-bars"><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /><i /></div></div>
    </section>
    <Leaderboard />
    <section className="home-feature-strip"><div><Activity size={17} /><span>PLAYER OVERVIEW</span></div><div><BarChart3 size={17} /><span>CAREER ANALYTICS</span></div><div><Swords size={17} /><span>BR CAREER DATA</span></div><div><Trophy size={17} /><span>RANK DETAILS</span></div></section>
    <section id="features" className="home-content">
      <div className="home-section-title"><div><span className="home-section-kicker">DROPZONE TRACKER</span><h2>Everything about<br />your <span>performance.</span></h2></div><p>Inspired by competitive game trackers, built around Free Fire player data. Search by UID to open a detailed player dashboard.</p></div>
      <div className="home-feature-grid">
        <article><div className="home-feature-icon"><Users size={20} /></div><span>01 / PROFILE</span><h3>Player identity</h3><p>Nickname, UID, level, guild, likes and the rank information available from the data provider.</p></article>
        <article><div className="home-feature-icon"><Crosshair size={20} /></div><span>02 / PERFORMANCE</span><h3>Career statistics</h3><p>Battle Royale and Clash Squad career stats, split into available modes and metrics.</p></article>
        <article><div className="home-feature-icon"><BarChart3 size={20} /></div><span>03 / PROGRESSION</span><h3>Track over time</h3><p>Historical progression can be recorded from the first successful lookup once database storage is connected.</p></article>
      </div>
      <div id="about" className="home-integrity"><div><span className="home-section-kicker">DATA INTEGRITY</span><h3>Real data only. <span>No fake leaderboards.</span></h3></div><p>Garena does not publish a supported public player-statistics API for third-party trackers. DropZone uses independent community data providers, so availability and supported fields can vary. Match-by-match history and global leaderboards will only be added when a reliable data source supports them.</p></div>
    </section>
    <section className="home-bottom-cta"><div><span className="home-section-kicker">READY TO CHECK YOUR STATS?</span><h2>Find your <span>player profile.</span></h2></div><Link href="#top" className="home-cta-link">SEARCH UID <ArrowRight size={17} /></Link></section>
  </div>;
}
