import Link from "next/link";
import { ArrowUpRight, BarChart3, Crosshair, Database, Search, ShieldCheck, Swords, Trophy } from "lucide-react";

export default function HomePage() {
  return <>
    <section className="hero section-wrap">
      <div className="hero-copy">
        <div className="eyebrow"><span className="eyebrow-line" /> PLAYER INTELLIGENCE / INDIA</div>
        <h1>Know your<br /><span>game.</span> Own it.</h1>
        <p className="hero-lede">A sharper view of your Free Fire performance. Search a player, explore career stats, and start building a record that moves with every season.</p>
        <form action="/player" method="get" className="search-panel">
          <div className="search-label"><Search size={15} /> PLAYER LOOKUP <span>IND REGION</span></div>
          <div className="search-row">
            <input name="uid" inputMode="numeric" pattern="[0-9]{5,15}" minLength={5} maxLength={15} placeholder="Enter Free Fire UID" aria-label="Free Fire player UID" required />
            <input type="hidden" name="region" value="IND" />
            <button type="submit">TRACK PLAYER <ArrowUpRight size={17} /></button>
          </div>
          <div className="search-foot"><ShieldCheck size={13} /> Public lookup · No account required</div>
        </form>
        <div className="hero-proof"><span><i /> SOURCE-VERIFIED DATA</span><span><i /> UID-FIRST SEARCH</span><span><i /> HISTORY FROM FIRST TRACK</span></div>
      </div>
      <div className="hero-art" aria-label="DropZone abstract gaming analytics artwork">
        <div className="art-grid" /><div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
        <div className="art-crosshair"><Crosshair size={58} strokeWidth={1} /></div><div className="art-index">DZ / 001</div>
        <div className="art-caption"><span>PERFORMANCE</span><strong>IS A SIGNAL.</strong></div><div className="art-coordinates">IND / 01<br />PLAYER DATA INTERFACE</div>
      </div>
    </section>
    <section className="ticker"><div>PLAYER DATA, WITHOUT THE NOISE</div><span>✳</span><div>TRACK YOUR PROGRESSION</div><span>✳</span><div>BUILT FOR THE INDIA SERVER</div><span>✳</span><div>PLAYER DATA, WITHOUT THE NOISE</div></section>
    <section id="features" className="features section-wrap">
      <div className="section-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> THE TOOLKIT</div><h2>Every stat tells<br />a <span>story.</span></h2></div><p>Built to turn public player information into a clear, useful performance record. Features only appear when a verified data source supports them.</p></div>
      <div className="feature-grid">
        <article className="feature-card"><div className="feature-icon"><Search /></div><span className="feature-number">01 / LOOKUP</span><h3>Player profiles</h3><p>Find a player by UID and inspect the profile, level, rank and guild information returned by the data provider.</p><div className="feature-arrow"><ArrowUpRight /></div></article>
        <article className="feature-card"><div className="feature-icon"><BarChart3 /></div><span className="feature-number">02 / ANALYTICS</span><h3>Career stats</h3><p>Understand supported BR career performance across Solo, Duo and Squad.</p><div className="feature-arrow"><ArrowUpRight /></div></article>
        <article className="feature-card"><div className="feature-icon"><Swords /></div><span className="feature-number">03 / COMPARE</span><h3>Player versus player</h3><p>Compare verified fields side by side. No invented numbers or misleading scores.</p><div className="feature-arrow"><ArrowUpRight /></div></article>
        <article className="feature-card"><div className="feature-icon"><Trophy /></div><span className="feature-number">04 / COMMUNITY</span><h3>Tracked rankings</h3><p>Explore players DropZone has actually tracked, with clear coverage and update timestamps.</p><div className="feature-arrow"><ArrowUpRight /></div></article>
      </div>
    </section>
    <section id="about" className="manifesto section-wrap">
      <div className="manifesto-mark"><Database size={22} /></div><div className="manifesto-content"><div className="eyebrow"><span className="eyebrow-line" /> OUR STANDARD</div><h2>No fake stats.<br /><span>No guesswork.</span></h2><p>DropZone displays data returned by its configured provider and records when it was retrieved. If a field is unavailable, we say so. Historical progression begins when a player is first recorded — never before.</p></div>
      <div className="manifesto-side"><span>DATA INTEGRITY</span><strong>01—04</strong><small>THE DROPZONE STANDARD</small></div>
    </section>
    <section className="bottom-cta section-wrap"><div><div className="eyebrow"><span className="eyebrow-line" /> READY WHEN YOU ARE</div><h2>Put your UID<br />on the <span>board.</span></h2></div><Link href="/" className="cta-link">TRACK A PLAYER <ArrowUpRight size={18} /></Link></section>
  </>;
}
