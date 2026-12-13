# DropZone Data API

A small FastAPI service intended for Render. It proxies documented provider endpoints only; it does not reverse-engineer Garena authentication or collect player passwords, guest credentials, JWTs, or private tokens.

## Render settings

- Runtime: Python
- Build command: `pip install -r backend/requirements.txt`
- Start command: `uvicorn backend.main:app --host 0.0.0.0 --port $PORT`
- Region: Singapore
- Plan: Free

## Environment

Set these in the Render service dashboard after creating the service:

- `GAMESKINBO_API_KEY` — required for real profile/rank lookup.
- `DROPZONE_GATEWAY_TOKEN` — required shared secret; set the same random 32+ byte value in Vercel and Render. Player requests without the matching Bearer token are rejected.
- `ALLOWED_ORIGINS` — set this to your exact Vercel production and preview origins as needed. CORS is not a substitute for gateway authentication.
- `FF_API_KEY` — optional, for BR Solo/Duo/Squad career statistics.
- `ALLOWED_ORIGINS` — optional comma-separated allowed frontend origins.
- `PROFILE_CACHE_SECONDS` — optional, default 300 seconds.

Never commit provider keys. A free provider plan is quota-limited; self-hosting does not remove upstream quotas or Garena rate limits.

## Endpoints

- `GET /health` — service and provider configuration status.
- `GET /v1/player/{uid}?region=IND` — authenticated profile/rank proxy; optional `include_career=true`.
- Interactive docs and the OpenAPI schema are disabled.
- `GET /v1/leaderboard?region=IND&mode=br|cs` — honest scope response; it does not fabricate global leaderboard data.

## Local run

```bash
pip install -r backend/requirements.txt
uvicorn backend.main:app --reload
```
