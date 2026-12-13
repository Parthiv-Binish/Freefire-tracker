# Vercel deployment

## Before deployment

1. Create or connect the dedicated Neon project.
2. Apply `database/migrations/0001_initial.sql`.
3. Confirm the pooled Neon connection string is configured in Vercel.
4. Create a GamesKinbo API key from https://api.gameskinbo.com/login.
5. Confirm the provider's current quota and terms for caching and public display.

See [Neon setup](NEON-SETUP.md) and [data-source research](DATA-SOURCES.md).

## Deploy

1. Import `Parthiv-Binish/Freefire-tracker` into Vercel.
2. Select the Next.js framework preset and repository root.
3. Add the environment variables below to Production (and Preview if needed).
4. Deploy.

## Environment variables

Required for player lookup:
- `GAMESKINBO_API_KEY`: API key from the GamesKinbo dashboard.
- `FF_PROVIDER=gameskinbo` (default).
- `GAMESKINBO_API_BASE_URL=https://api.gameskinbo.com` (default).

Required for profile history and tracked-player leaderboards:
- `DATABASE_URL`: Neon pooled Postgres connection string.

Optional:
- `DROPZONE_ADMIN_TOKEN`: protects the admin-only provider health and quota diagnostics.
- `FF_PROVIDER=community`, `FF_API_KEY`, `FF_API_BASE_URL` and `FF_API_USER_AGENT`: optional Free Fire Community API integration.

The Next.js server calls GamesKinbo directly at `/ff-info/get` and keeps the API key server-side. The player lookup no longer requires a Render FastAPI gateway or `DROPZONE_GATEWAY_TOKEN`.

Never add secrets to `NEXT_PUBLIC_*` variables or commit them to Git. Do not paste API keys into chat.

## Verify

- Open the homepage and submit a known Indian UID with permission to look up the profile.
- Check `/api/players/UID?region=IND` for a real provider response.
- Check `/api/provider-health?uid=UID&region=IND` with the admin token to test provider and database connectivity.
- Confirm successful responses are stored in Neon.
- Repeat the lookup within ten minutes and confirm database cache behavior.
- If the provider is unavailable, verify stale stored data is clearly labelled.

## Hosting note

Vercel Hobby is intended for personal, non-commercial use. If DropZone becomes commercial, review Vercel's current plan terms.

## Rank icon proxy

The route `/api/rank-icon/[tier]` accepts documented tier slugs and uses the configured HTTPS image directory. It falls back to the built-in SVG badge when no valid image is available. Optional variables:
- `RANK_ICON_API_BASE_URL`
- `RANK_ICON_API_KEY`

Only configure a provider after verifying its exact image paths and authentication contract.
