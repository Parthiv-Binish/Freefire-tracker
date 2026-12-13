# Architecture

## Overview

DropZone uses a Next.js frontend and API routes on Vercel, a private FastAPI provider gateway on Render, and Neon PostgreSQL for durable player data.

```text
Browser
  └── Next.js UI + API routes (Vercel)
        ├── Validate UID + region
        ├── Read fresh cached player from Neon
        ├── Call Render FastAPI /v1/player/{uid}
        │     └── GamesKinbo API (key stored only on Render)
        ├── Normalize and validate provider response
        └── Persist player + immutable snapshots
              └── Neon PostgreSQL
```

Vercel authenticates to Render with a server-side bearer token. Neither the GamesKinbo key nor the gateway token is exposed to browser code.

## Stack

- Next.js App Router + TypeScript on Vercel.
- FastAPI + httpx on Render.
- GamesKinbo Free Fire Info API as the player profile provider.
- Neon PostgreSQL for profiles, snapshots and tracked-player leaderboards.
- Zod for request validation and plain CSS for the interface.

## Request lifecycle

1. Browser requests `/api/players/{uid}?region=IND`.
2. Vercel validates UID and region.
3. Vercel returns a fresh Neon cached record when available.
4. On cache miss, Vercel calls Render `/v1/player/{uid}` using `DROPZONE_DATA_API_URL` and `DROPZONE_GATEWAY_TOKEN`.
5. Render validates the bearer token, then calls GamesKinbo using its server-side `GAMESKINBO_API_KEY`.
6. Render caches provider responses in-process for the configured 300-second default TTL.
7. Vercel validates the returned UID, normalizes the profile and stores it plus an immutable snapshot in Neon.

If the provider fails, Vercel may return a last-known Neon record only with an explicit stale marker. Unsupported match history or global leaderboard data is never fabricated.

## Environment variables

### Vercel
- `DROPZONE_DATA_API_URL=https://dropzone-data-api.onrender.com`
- `DROPZONE_GATEWAY_TOKEN`: must exactly match the Render service value.
- `DATABASE_URL`: Neon pooled connection string.
- `DROPZONE_ADMIN_TOKEN`: protects admin-only diagnostics.

### Render
- `GAMESKINBO_API_KEY`: GamesKinbo API credential.
- `DROPZONE_GATEWAY_TOKEN`: private gateway bearer secret; must match Vercel.
- Optional `PROFILE_CACHE_SECONDS` (default 300).

Never expose any of these values through `NEXT_PUBLIC_*` variables or commit them to Git.

## Capabilities and limitations

- Player profile and BR/CS rank fields come from GamesKinbo.
- Career match totals/history are unavailable unless the optional career provider is configured and verified.
- Leaderboards rank players actually tracked by DropZone in Neon; they are not represented as global Garena rankings.
- Render's in-process cache is best-effort and resets on service restarts. Neon remains the durable cache and history store.
