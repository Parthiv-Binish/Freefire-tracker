# DropZone roadmap

## Milestone 0 — Repository and provider validation

- [x] Create project documentation.
- [x] Select Neon PostgreSQL.
- [ ] Create Neon project and configure environment variables.
- [ ] Test provider candidates against real Indian UIDs.
- [ ] Confirm provider quota and permitted public display/storage.
- [ ] Lock the provider adapter contract.

**Exit criteria:** a real Indian profile and real BR stats are retrieved successfully; provider usage terms and quota are understood.

## Milestone 1 — Public tracker MVP

- [x] Responsive competitive-tracker homepage foundation.\n- [x] Regional leaderboard UI and server route (experimental upstream; live verification pending).\n- [x] Provider health-check endpoint.\n- [x] Secure server-side game-asset proxy (requires asset-enabled API key).
- [x] India UID search route and input validation (provider success still needs real UID tests).
- [x] Player profile and rank display foundation.
- [x] Supported BR career statistics adapter foundation.
- [ ] Explicit missing-data states.
- [ ] Neon persistence and 10-minute cache.
- [ ] Provider source and last-updated labels.
- [ ] Error, timeout and rate-limit handling.

## Milestone 2 — Analytics

- [ ] Player comparison.
- [ ] Historical snapshots.
- [ ] Rank and career-stat progression.
- [ ] Shareable profile URLs.
- [ ] Tracked-player leaderboard.

## Milestone 3 — Community

- [ ] Guild information.
- [ ] Guild discovery only if provider capability is verified.
- [ ] Aggregate search trends.
- [ ] SEO metadata and social share cards.
- [ ] Public privacy and data-source pages.

## Milestone 4 — Production readiness

- [ ] Provider permission and data-use review.
- [ ] Rate limits and abuse controls.
- [ ] Database backup/restore test.
- [ ] Accessibility and mobile QA.
- [ ] Monitoring and error reporting.
- [ ] Hosting plan appropriate for commercial use if monetization is planned.

## Explicitly out of scope until verified

- Global all-player rankings.
- Individual match history.
- Live match tracking.
- Historical seasons before DropZone first recorded the player.
- Any account login, account mutation, password or token collection.
- Unverified CS statistics.
\n## New API study status\n\n- [x] Compare documented profile/stat providers.\n- [x] Research India leaderboard sources and limitations.\n- [x] Document API-key acquisition and free-tier quotas.\n- [x] Document game-asset sources and copyright/licence cautions.\n- [ ] Confirm live India leaderboard response and provider availability.\n- [ ] Confirm live player response using consenting Indian UIDs.\n- [ ] Add dedicated Neon database and durable leaderboard/profile cache.\n