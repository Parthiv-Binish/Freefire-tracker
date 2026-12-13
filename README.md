# DropZone

**Free Fire player analytics for the Indian community.**

DropZone is an independent Free Fire player profile and rank tracker inspired by competitive gaming analytics sites. It focuses on real provider data, transparent freshness indicators and player snapshots collected after tracking begins.

> Unofficial fan project. DropZone is not affiliated with, endorsed by, or sponsored by Garena or Free Fire.

## Product

- UID-based player lookup for India and other supported regions.
- Player profile, account level, likes, BR/CS rank points, guild, pet and equipped items.
- BR/CS rank progression charts built from real profile snapshots collected by DropZone.
- BR/CS leaderboard of players actually tracked on DropZone (not the global Garena Top 100).
- Free Fire item icons from the ShahGCreator community CDN, served through a cached server-side proxy.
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

The app never calls providers directly from the browser. The GamesKinbo API key is server-side only.

### Item artwork: ShahGCreator community CDN

- Source: https://github.com/ShahGCreator/icon
- Direct CDN pattern: https://cdn.jsdelivr.net/gh/ShahGCreator/icon@main/PNG/{item_ID}.png
- No API key or separate account required.
- DropZone proxies and caches images through `/api/assets/:itemId`.
- The library contains item icons by numeric ID; it is not a player-statistics API or a documented rank-badge library.

The repository's code licence does not automatically grant rights to the underlying Free Fire artwork. Check asset provenance and rights before public or commercial use.

## Environment variables

| Variable | Purpose |
|---|---|
| DATABASE_URL | Neon pooled Postgres connection string |
| FF_PROVIDER | gameskinbo (default) |
| GAMESKINBO_API_KEY | Free GamesKinbo API key |
| GAMESKINBO_API_BASE_URL | Defaults to https://api.gameskinbo.com |

Never commit environment files, database URLs or API keys.

## API endpoints

- GET /api/players/:uid?region=IND — live profile and rank data; successful refreshes are stored as history snapshots.
- GET /api/leaderboard?region=IND&mode=br|cs — Neon-backed DropZone tracked-player ranking, not global Top 100.
- GET /api/provider-health?uid=PLAYER_UID&region=IND — checks database connectivity and the configured profile API.
- GET /api/provider-usage — reads the GamesKinbo quota without exposing its key.
- GET /api/assets/:itemId — cached PNG item icon from the ShahGCreator jsDelivr CDN; no API key required.

## Run locally

Requirements: Node.js 20.9+.

1. Clone https://github.com/Parthiv-Binish/Freefire-tracker
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Add `GAMESKINBO_API_KEY` and `DATABASE_URL`.
5. Apply `database/migrations/0001_initial.sql` to the dedicated Neon database.
6. Run `npm run dev`.

## Current infrastructure status

- Vercel deployment and GitHub CI are configured.
- GamesKinbo integration is implemented, but no user API key is configured yet, so real player requests cannot be completed.
- Neon is connected to the Vercel project and the initial schema migration is applied. BR and CS tracked-player API routes both return HTTP 200 with an empty list until real player profiles are stored.
- The public global India Top-100 sources researched so far are unavailable: FreeFire FWX returned 404, and HL Gaming says its API is paused and India is unavailable.
- The homepage includes the BR/CS tracked-player leaderboard UI. It populates from real profiles stored in Neon. Player pages include BR/CS rank progression charts from recorded snapshots; history begins when a player is first tracked and grows after successful refreshes.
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