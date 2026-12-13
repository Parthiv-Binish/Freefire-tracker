# DropZone roadmap

## Milestone 0 — Repository and provider validation

- [x] Create project documentation and architecture.
- [x] Select Neon PostgreSQL and provision a dedicated Vercel Marketplace database.
- [x] Apply the initial schema migration and verify the public tables.
- [x] Compare documented Free Fire providers and test no-key alternatives from production.
- [x] Identify a free GamesKinbo profile/rank API plan.
- [ ] Configure a real GamesKinbo API key.
- [ ] Test at least five consenting Indian UIDs and confirm the provider's response/usage limits.

**Exit criteria:** live Indian profiles and BR/CS rank data are verified using the configured free key.

## Milestone 1 — Public tracker foundation

- [x] Responsive Tracker.gg-inspired homepage and player dashboard.
- [x] Free Fire player/item icon assets with source attribution.
- [x] India UID search and server-side provider adapters.
- [x] GamesKinbo profile/rank adapter.
- [x] Optional Free Fire Community BR career-stat adapter.
- [x] Neon persistence, profile snapshots and provider-event schema.
- [x] Neon-backed BR and CS tracked-player leaderboard API.
- [x] Provider health and GamesKinbo usage endpoints.
- [x] GitHub CI and Vercel deployment.
- [ ] Configure GamesKinbo key and verify a real player lookup.
- [ ] Verify optional BR Solo/Duo/Squad career stats with a second provider key.

## Milestone 2 — Analytics

- [ ] Player comparison.
- [ ] Rank and career-stat progression charts.
- [ ] Shareable profile URLs and social cards.
- [ ] Profile refresh scheduling and cache/quota optimization.
- [ ] Season progression, only where provider data supports it.
- [ ] Tracked-player leaderboard population and ranking validation.

## Milestone 3 — Community

- [ ] Guild detail pages and discovery only if supported by a reliable provider.
- [ ] Aggregate search trends.
- [ ] Player follows and watchlists.
- [ ] Privacy and data-source pages.
- [ ] Public API usage and service status view.

## Milestone 4 — Production readiness

- [ ] Confirm provider permission for caching, persistence and public display.
- [ ] Rate limits, abuse controls and UID lookup protection.
- [ ] Database backup/restore test.
- [ ] Accessibility and mobile QA.
- [ ] Monitoring and error reporting.
- [ ] Hosting plan appropriate for commercial use if monetization is planned.

## Explicitly unavailable until a verified source exists

- Official/global India Top-100 rankings. The researched providers are paused, unavailable or returned 404.
- Individual match history.
- Live match tracking.
- Historical seasons before DropZone first recorded a player.
- Unverified CS career statistics.
- Any account login, account mutation, password or token collection.
