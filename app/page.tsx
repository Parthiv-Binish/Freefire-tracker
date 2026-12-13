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
      <div className="home-hero-graphic" aria-hidden="true">
        <div className="graphic-grid" />
        <div className="graphic-orbit graphic-orbit-a" /><div className="graphic-orbit graphic-orbit-b" />
        <span className="graphic-code">DROPZONE / BATTLE READY</span>
        <span className="graphic-coord">BATTLE ROYALE<br />IND / 01</span>
        <svg className="ff-hero-art" viewBox="0 0 520 390" role="presentation">
          <defs>
            <linearGradient id="ff-jacket" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#59616a"/><stop offset=".55" stopColor="#20262d"/><stop offset="1" stopColor="#0c1015"/></linearGradient>
            <linearGradient id="ff-gold" x1="0" y1="0" x2="1" y2="1"><stop stopColor="#ffe58a"/><stop offset="1" stopColor="#d68b00"/></linearGradient>
            <filter id="ff-glow"><feGaussianBlur stdDeviation="9"/></filter>
          </defs>
          <circle cx="266" cy="178" r="138" fill="#ffbf24" opacity=".10" filter="url(#ff-glow)"/>
          <path d="M91 323 132 278 174 264 208 240 307 238 353 270 411 323Z" fill="#ffbf24" opacity=".12"/>
          <g transform="translate(90 18)">
            <path d="M139 111 153 68 184 43 222 37 259 57 277 92 270 132 246 158 189 158 153 139Z" fill="#171d24" stroke="#8c969e" strokeWidth="3"/>
            <path d="M158 94 174 55 215 43 253 65 265 103 247 124 177 124Z" fill="#3a424a"/>
            <path d="M175 105 203 94 250 104 244 130 188 137Z" fill="#0b1015" stroke="#ffbf24" strokeWidth="2"/>
            <path d="M193 112 215 108 239 115 232 124 197 126Z" fill="#d5d9dc"/>
            <path d="M182 151 250 151 268 177 300 207 321 323 101 323 125 213 160 179Z" fill="url(#ff-jacket)" stroke="#69737d" strokeWidth="3"/>
            <path d="M183 153 216 176 250 153 268 184 238 222 197 222 164 184Z" fill="#11171d" stroke="#ffbf24" strokeWidth="2"/>
            <path d="M205 177 226 191 245 176 238 221 214 234 195 218Z" fill="#343d46"/>
            <path d="M142 183 111 205 77 278 103 291 156 234 179 201Z" fill="#252d35" stroke="#78828c" strokeWidth="3"/>
            <path d="M260 184 294 204 321 267 296 283 260 232 244 207Z" fill="#202830" stroke="#78828c" strokeWidth="3"/>
            <path d="M102 281 84 300 104 314 128 294Z" fill="#c48a17"/>
            <path d="M295 271 322 261 338 282 311 299Z" fill="#c48a17"/>
            <path d="M175 244 252 244 270 323 148 323Z" fill="#171d23" stroke="#4b555f" strokeWidth="3"/>
            <path d="M184 256 238 256 244 276 177 276Z" fill="#ffbf24" opacity=".9"/>
            <path d="M183 288 239 288" stroke="#707b85" strokeWidth="4"/>
            <path d="M156 160 174 147 194 159 184 181Z" fill="#d49a24"/>
          </g>
          <g transform="translate(280 204) rotate(-17)">
            <path d="M0 31 142 31 158 23 212 23 220 35 158 43 143 39 0 39Z" fill="#151b20" stroke="#aab1b6" strokeWidth="2"/>
            <path d="M27 26 115 26 115 45 27 45Z" fill="#343d45"/>
            <path d="M60 43 83 43 77 77 61 77Z" fill="#1a2026" stroke="#aab1b6" strokeWidth="2"/>
            <path d="M117 27 138 27 138 44 117 44Z" fill="#ffbf24"/>
            <path d="M16 31 16 39 0 39 0 31Z" fill="#aeb6bd"/>
            <path d="M152 30 215 30" stroke="#ffbf24" strokeWidth="3"/>
            <path d="M93 24 93 13 111 13 111 24" fill="none" stroke="#aab1b6" strokeWidth="3"/>
          </g>
          <path d="M40 336H480" stroke="#ffbf24" strokeOpacity=".45"/>
          <text x="42" y="357" fill="#ffbf24" fontSize="10" letterSpacing="3">SURVIVE • ADAPT • DOMINATE</text>
        </svg>
        <div className="graphic-weapon-label"><span /> LOADOUT / ASSAULT CLASS</div>
      </div>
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
