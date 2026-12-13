# Architecture

## Overview

DropZone uses a single Next.js application with server-side route handlers. The browser never receives the external Free Fire provider key or Neon connection string.

```text
Browser
  └── Next.js UI (Vercel)
        ├── Server Components / Client Components
        └── Route Handler: /api/players/[uid]
              ├── Validate UID + region
              ├── Read fresh cached record from Neon
              ├── Provider adapter (server-side HTTP)
              ├── Normalize and validate provider response
              └── Persist player + immutable snapshot
                    └── Neon PostgreSQL
```

## Stack decisions

- Next.js App Router + TypeScript: UI and API routes in one deployment.
- Neon PostgreSQL: persistent records and historical snapshots.
- `@neondatabase/serverless`: serverless-friendly Postgres driver.
- Zod: validate environment variables and request parameters.
- Plain CSS: custom visual system; no Tailwind.
- Vercel: deploy the Next.js app.

This avoids a separate always-on API host for the first release. Neon is the database, not a browser-facing REST API. All SQL runs on the server.

## Request lifecycle

1. Accept a UID and region from the browser.
2. Validate UID as a numeric string (never cast it to a JavaScript number).
3. Check Neon for a recent cached record.
4. If the record is fresh, return it with its original retrieval timestamp.
5. Otherwise call the configured provider adapter from the server.
6. Validate the response shape and required identity fields.
7. Upsert the current player record and append a snapshot.
8. Return normalized data and source metadata.

If a provider call fails, return a controlled error. A stale cached record may be returned only with `stale: true` and its original `fetchedAt` timestamp.

## Provider adapter contract

Each provider must implement the same internal interface:

- `getPlayerProfile(uid, region)`
- `getCareerStats(uid, region)`
- `searchPlayersByNickname(query, region)` (optional; only enabled when provider capability is verified)

A provider adapter returns raw payloads plus normalized fields. Unsupported capabilities must be explicit; never fill gaps with fabricated values.

## Cache policy

Initial application cache TTL: 10 minutes for profile and career data. This is a DropZone policy, not a promise from the upstream provider. Tune only after measuring provider limits and freshness.

- Deduplicate simultaneous refreshes for the same UID/region where practical.
- Apply per-IP and global request limits before calling the provider.
- Record provider failures and quota responses without storing them as player data.
- Never run a full-population refresh job; there is no verified complete player index.

## Neon connection policy

- Use the pooled Neon connection string for application traffic.
- Use the direct/unpooled connection string for migrations.
- Store both only in local/deployment secret configuration.
- Keep schema changes as committed SQL migrations.
- Do not expose Neon credentials or query Neon directly from browser code.

## Deployment

- Vercel hosts the Next.js app and server-side route handlers.
- Neon hosts PostgreSQL.
- GitHub stores source and migrations.
- Provider credentials are configured as Vercel environment variables.

Free-tier plans are suitable for a development/public beta, not a guaranteed commercial SLA. Review current usage limits before launch.
