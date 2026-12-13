import Link from "next/link";
import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: { default: "DropZone — Free Fire Player Tracker", template: "%s | DropZone" },
  description: "Track Free Fire player profiles, ranks and career performance. Independent community analytics for India.",
  applicationName: "DropZone",
  openGraph: { title: "DropZone — Free Fire Player Tracker", description: "Your game. Your numbers. Tracked over time.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body><div className="site-shell">
    <header className="topbar">
      <Link className="brand" href="/" aria-label="DropZone home"><span className="brand-mark">D<span>Z</span></span><span className="brand-name">DROPZONE<span className="brand-dot">.</span></span></Link>
      <nav className="nav-links" aria-label="Main navigation"><Link href="/">Home</Link><Link href="/player">Player</Link><Link href="/leaderboards">Leaderboard</Link><Link href="/ranks">Ranks</Link><Link href="/compare">Compare</Link><Link href="/about">About</Link></nav><form className="topbar-search" action="/player" method="get"><input name="uid" inputMode="numeric" pattern="[0-9]{5,15}" minLength={5} maxLength={15} placeholder="Search by UID" aria-label="Search by UID" required/><input type="hidden" name="region" value="IND"/><button type="submit">SEARCH</button></form>
      <div className="topbar-meta"><span className="status-dot" /> INDIA REGION / BETA</div>
    </header>
    <main>{children}</main>
    <footer className="footer"><Link className="footer-brand" href="/">DROPZONE<span>.</span></Link><p>Independent community project. Not affiliated with Garena or Free Fire. <a href="https://github.com/ShahGCreator/icon" target="_blank" rel="noreferrer">Free Fire icons by Shah G Creator</a>.</p><span>© {new Date().getFullYear()} DropZone</span></footer>
  </div></body></html>;
}
