# DropZone deployment

## Services

- **Vercel:** Next.js frontend and server-side API routes.
- **Render:** FastAPI provider gateway (`dropzone-data-api`).
- **Neon:** PostgreSQL for tracked profiles and history.

## Render configuration

Service: `dropzone-data-api`

- Repository: `Parthiv-Binish/Freefire-tracker`
- Root directory: repository root
- Build: `pip install -r backend/requirements.txt`
- Start: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`

Required Render environment variables:
- `GAMESKINBO_API_KEY`
- `DROPZONE_GATEWAY_TOKEN`

Optional:
- `PROFILE_CACHE_SECONDS=300`
- `FF_API_KEY` for the optional career stats provider.

Health endpoint: `https://dropzone-data-api.onrender.com/health`

## Vercel configuration

Required:
- `DROPZONE_DATA_API_URL=https://dropzone-data-api.onrender.com`
- `DROPZONE_GATEWAY_TOKEN` (must exactly match Render)
- `DATABASE_URL` (Neon pooled connection string)

Optional:
- `DROPZONE_ADMIN_TOKEN` for admin-only provider diagnostics.

The GamesKinbo key belongs on Render only. Do not copy it to Vercel or expose it through `NEXT_PUBLIC_*`.

## Player request flow

The frontend calls `/api/players/{uid}?region=IND`. Vercel checks Neon first, then calls Render `/v1/player/{uid}?region=IND` with an Authorization Bearer header. Render calls GamesKinbo and returns the upstream profile. Vercel stores successful responses in Neon.

## Verify after deployment

1. Confirm Render `/health` returns `status: ok`.
2. Confirm Render has both `GAMESKINBO_API_KEY` and `DROPZONE_GATEWAY_TOKEN` configured.
3. Confirm Vercel has `DROPZONE_DATA_API_URL`, `DROPZONE_GATEWAY_TOKEN` and `DATABASE_URL`.
4. Submit a known Indian UID with permission to look up its profile.
5. Confirm `/api/players/UID?region=IND` returns real profile fields.
6. Use the protected `/api/provider-health?uid=UID&region=IND` endpoint to test Render, GamesKinbo and Neon.

Never commit secrets or paste them into source files or chat.

## Data integrity

- No fabricated player profiles, global rankings or match history.
- Tracked-player leaderboards are based on actual Neon records.
- Stale responses are explicitly labelled.
- Missing upstream fields remain unavailable.
