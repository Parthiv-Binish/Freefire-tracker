# DropZone

**Free Fire player analytics, built for the Indian community.**

DropZone is an independent, public-facing player lookup and performance-tracking website inspired by the information architecture of gaming analytics platforms. It is designed around verified provider data, transparent freshness indicators and historical snapshots collected from the moment a player is first tracked.

> **Unofficial project:** DropZone is not affiliated with, endorsed by, or sponsored by Garena or Free Fire. All game names and trademarks belong to their respective owners.

## Product goals

- Search an Indian Free Fire player by UID.
- Display profile, rank and supported career statistics from a real data provider.
- Compare players using fields available for both profiles.
- Save dated snapshots so users can inspect changes over time.
- Build a clearly labelled leaderboard of **tracked players**, not a fabricated global ranking.
- Keep the site public: no account is required for basic lookup.

## Technology

| Layer | Choice |
|---|---|
| Web application | Next.js App Router + TypeScript |
| UI | Custom responsive CSS (no Tailwind) |
| Database | Neon PostgreSQL |
| Database driver | `@neondatabase/serverless` |
| Validation | Zod |
| Charts | Recharts (analytics milestone) |
| Deployment | Vercel |
| Source control | GitHub |

## Data source policy

The application must never invent player profiles or statistics.

1. **Preferred documented provider:** [Free Fire Community API](https://docs.freefirecommunity.com/). It documents India (`ind`) support and server-side API-key authentication. Production access is quota/plan-dependent; it is not an unlimited free API.
2. **Free GitHub-hosted candidate for evaluation:** [PRINCE-LKTEAM/Free-Fire-API](https://github.com/PRINCE-LKTEAM/Free-Fire-API). Its README advertises unauthenticated player search and BR/CS stats through a Render-hosted instance. Treat this as experimental: uptime, rate limits, data rights and maintenance are not guaranteed, and the repository currently provides API documentation rather than a self-hostable implementation.
3. **Not selected for production:** projects that require Garena account credentials, private/internal endpoints, token generation, protobuf reverse engineering or account actions. These carry account-security, policy and maintenance risks.

Provider selection is controlled by server-side adapters. Do not call third-party APIs directly from the browser.

## Local development

Requirements: Node.js 20.9+ and a Neon PostgreSQL database.

```bash
git clone https://github.com/Parthiv-Binish/Freefire-tracker.git
cd Freefire-tracker
npm install
cp .env.example .env.local
```

Fill in the environment variables in `.env.local`, then apply the SQL migration in `database/migrations/0001_initial.sql` using the Neon SQL Editor or a direct migration connection.

```bash
npm run dev
```

Open http://localhost:3000.

## Environment variables

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | Neon pooled connection string for application queries |
| `FF_PROVIDER` | `community` (documented provider) or `freefireinfo` (experimental candidate) |
| `FF_API_BASE_URL` | Provider base URL |
| `FF_API_KEY` | Provider key, required for Free Fire Community API |
| `FF_API_USER_AGENT` | Required custom User-Agent for Free Fire Community API |

Never commit `.env.local`, database URLs or API keys.

## Live data endpoints

- `GET /api/players/:uid?region=IND` — player profile and provider-supported career stats.
- `GET /api/leaderboard?region=ind&mode=rank` — India regional leaderboard (community provider; live availability must be verified).
- `GET /api/leaderboard?region=ind&mode=pass` — India pass leaderboard.
- `GET /api/provider-health` — upstream health check.
- `GET /api/assets/:itemId` — server-side Free Fire asset proxy (requires a provider key and an asset-enabled plan).

GamesKinbo is the primary free profile/rank provider (100 calls/month, 5/minute, no card) once GAMESKINBO_API_KEY is configured. The optional Free Fire Community API can provide BR career stats. The global India Top-100 feed is currently unavailable from researched public providers, so DropZone uses a database-backed tracked-player leaderboard when Neon is connected. No mock ranking entries are included.

## Documentation

- [Architecture](docs/ARCHITECTURE.md)
- [Detailed API and leaderboard study](docs/API-STUDY-2026-12.md)\n- [Free Fire assets and licensing](docs/FREEFIRE-ASSETS.md)\n- [API provider research](docs/DATA-SOURCES.md)
- [Database design](docs/DATABASE.md)
- [Neon setup](docs/NEON-SETUP.md)
- [Vercel deployment](docs/DEPLOYMENT.md)
- [Product roadmap](docs/ROADMAP.md)
- [Security and compliance](docs/SECURITY.md)

## Data integrity rules

- Missing source fields remain unavailable; they are not converted to zero.
- Every stored response records its provider and retrieval time.
- Historical snapshots are collected prospectively; historical data before DropZone existed cannot be reconstructed.
- Leaderboards are limited to players actually tracked by DropZone.
- A stale cached response must display its original update time.
- If the provider is unavailable, show an honest unavailable/stale state rather than sample data.

## Status

**Foundation / provider verification.** The website scaffold is being built before provider selection is locked. A public API response must be tested with real Indian UIDs before any feature is marked production-ready.

## Maintainer

Created by [Parthiv Binish](https://github.com/Parthiv-Binish).

