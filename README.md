# DropZone

**Free Fire player analytics for the Indian community.**

DropZone is an independent Free Fire player profile and rank tracker inspired by competitive gaming analytics sites. It focuses on real provider data, transparent freshness indicators and player snapshots collected after tracking begins.

> Unofficial fan project. DropZone is not affiliated with, endorsed by, or sponsored by Garena or Free Fire.

## Product

- UID-based player lookup for India and other supported regions.
- Player profile, account level, likes, BR/CS rank points, guild, pet and equipped items.
- Optional BR Solo/Duo/Squad career stats through a second provider.
- BR/CS leaderboard of players actually tracked on DropZone (not the global Garena Top 100).
- Public item/avatar icons from a community-maintained CDN, with source attribution.
- No fake players, fabricated match history or invented statistics.

## Technology

| Layer | Choice |
|---|---|
| Web | Next.js App Router + TypeScript |
| UI | Custom responsive CSS, Lucide icons, no Tailwind |
| Database | Neon PostgreSQL |
| Database driver | @neondatabase/serverless |
| Validation | Zod |
| Deployment | Vercel |
| Source | GitHub |

## Data providers

### Primary: GamesKinbo Free Fire Info API

- Docs: https://api.gameskinbo.com/documentation
- Dashboard: https://api.gameskinbo.com/login
- Free plan shown on the provider homepage: 100 API calls/month, 5 requests/minute, no credit card.
- Supports India and returns account, BR/CS rank points, guild, pet and equipped-item data.
- Does not document a match-history feed or global leaderboard endpoint.

### Optional: Free Fire Community API

- Docs: https://docs.freefirecommunity.com/
- Provides BR Solo/Duo/Squad career statistics.
- Production access requires a Trial Pass or paid quota plan; the free Trial is playground-only.
- Its key is separate from GamesKinbo.

The app never calls providers directly from the browser. API keys are server-side only.

## Environment variables

| Variable | Purpose |
|---|---|
| DATABASE_URL | Neon pooled Postgres connection string |
| FF_PROVIDER | gameskinbo (default) or community |
| GAMESKINBO_API_KEY | Free GamesKinbo API key |
| GAMESKINBO_API_BASE_URL | Defaults to https://api.gameskinbo.com |
| FF_API_KEY | Optional Free Fire Community API key for BR career stats |
| FF_API_BASE_URL | Defaults to https://developers.freefirecommunity.com/api/v1 |
| FF_API_USER_AGENT | Custom User-Agent required by Free Fire Community API |

Never commit environment files, database URLs or API keys.

## API endpoints

- GET /api/players/:uid?region=IND — profile and rank data; optional BR career stats if the second provider key is configured.
- GET /api/leaderboard?region=IND&mode=br|cs — Neon-backed DropZone tracked-player ranking, not global Top 100.
- GET /api/provider-health?uid=PLAYER_UID&region=IND — checks database connectivity and the configured profile API.
- GET /api/provider-usage — reads the GamesKinbo quota without exposing its key.
- GET /api/assets/:itemId — optional Free Fire Community asset proxy; requires an asset-enabled plan.

## Run locally

Requirements: Node.js 20.9+.

1. Clone https://github.com/Parthiv-Binish/Freefire-tracker
2. Run npm install.
3. Copy .env.example to .env.local.
4. Add GAMESKINBO_API_KEY and DATABASE_URL.
5. Apply database/migrations/0001_initial.sql to the dedicated Neon database.
6. Run npm run dev.

## Current infrastructure status

- Vercel deployment and GitHub CI are configured.
- GamesKinbo integration is implemented, but no user API key is configured yet, so real player requests cannot be completed.
- Neon is connected to the Vercel project and the initial schema migration is applied. BR and CS tracked-player API routes both return HTTP 200 with an empty list until real player profiles are stored.
- The public global India Top-100 sources researched so far are unavailable: FreeFire FWX returned 404, and HL Gaming says its API is paused and India is unavailable.
- The homepage includes the BR/CS tracked-player leaderboard UI. It will populate after real profiles are stored.
- No mock leaderboard or match-history data is used.

## Documentation

- Architecture: docs/ARCHITECTURE.md
- Detailed API and leaderboard study: docs/API-STUDY-2026-12.md
- Free Fire assets and licensing: docs/FREEFIRE-ASSETS.md
- Data-source summary: docs/DATA-SOURCES.md
- Database design: docs/DATABASE.md
- Neon setup: docs/NEON-SETUP.md
- Vercel deployment: docs/DEPLOYMENT.md
- Roadmap: docs/ROADMAP.md
- Security and compliance: docs/SECURITY.md

## Data integrity

- Missing fields remain unavailable; they are never converted to zero.
- Each stored response records its provider and retrieval time.
- Historical snapshots begin only after DropZone first tracks a player.
- Tracked-player rankings are never described as global rankings.
- If a provider is down, the app shows an honest error or stale snapshot.

Maintainer: Parthiv Binish — https://github.com/Parthiv-Binish
