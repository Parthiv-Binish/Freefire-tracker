from __future__ import annotations

import os
import re
import time
import hmac
from typing import Any

import httpx
from fastapi import FastAPI, Header, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

APP_VERSION = "0.1.0"
GAMESKINBO_BASE = os.getenv("GAMESKINBO_API_BASE_URL", "https://api.gameskinbo.com").rstrip("/")
GAMESKINBO_KEY = os.getenv("GAMESKINBO_API_KEY", "").strip()
COMMUNITY_BASE = os.getenv("FF_API_BASE_URL", "https://developers.freefirecommunity.com/api/v1").rstrip("/")
COMMUNITY_KEY = os.getenv("FF_API_KEY", "").strip()
GATEWAY_TOKEN = os.getenv("DROPZONE_GATEWAY_TOKEN", "").strip()
ALLOWED_ORIGINS = [
    origin.strip()
    for origin in os.getenv("ALLOWED_ORIGINS", "https://dropzone-freefire-tracker.vercel.app").split(",")
    if origin.strip()
]
CACHE_TTL = max(30, min(int(os.getenv("PROFILE_CACHE_SECONDS", "300")), 1800))
_uid_re = re.compile(r"^[0-9]{5,20}$")
_region_re = re.compile(r"^[A-Za-z]{2,5}$")

app = FastAPI(
    title="DropZone Data API",
    version=APP_VERSION,
    description="Private server-side Free Fire provider gateway.",
    docs_url=None,
    redoc_url=None,
    openapi_url=None,
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET"],
    allow_headers=["*"],
)

# Small best-effort process cache. Neon remains the durable cache in the web app.
_cache: dict[str, tuple[float, dict[str, Any]]] = {}


def validate_identity(uid: str, region: str) -> tuple[str, str]:
    uid = uid.strip()
    region = region.strip().upper()
    if not _uid_re.fullmatch(uid):
        raise HTTPException(status_code=422, detail="UID must contain 5–20 digits.")
    if not _region_re.fullmatch(region):
        raise HTTPException(status_code=422, detail="Invalid region code.")
    return uid, region


async def provider_get(url: str, headers: dict[str, str], params: dict[str, str]) -> dict[str, Any]:
    try:
        async with httpx.AsyncClient(timeout=httpx.Timeout(12.0, connect=5.0)) as client:
            response = await client.get(url, headers=headers, params=params)
    except httpx.TimeoutException as exc:
        raise HTTPException(status_code=504, detail="Player data provider timed out.") from exc
    except httpx.HTTPError as exc:
        raise HTTPException(status_code=502, detail="Could not reach player data provider.") from exc

    if response.status_code == 401 or response.status_code == 403:
        raise HTTPException(status_code=502, detail="Provider rejected its configured API credentials.")
    if response.status_code == 404:
        raise HTTPException(status_code=404, detail="Player was not found by the provider.")
    if response.status_code == 429:
        raise HTTPException(status_code=429, detail="Provider rate limit reached. Try again later.")
    if response.status_code >= 500:
        raise HTTPException(status_code=502, detail="Player data provider is temporarily unavailable.")
    if response.status_code >= 400:
        raise HTTPException(status_code=502, detail=f"Provider returned HTTP {response.status_code}.")

    try:
        payload = response.json()
    except ValueError as exc:
        raise HTTPException(status_code=502, detail="Provider returned an invalid JSON response.") from exc
    if not isinstance(payload, dict):
        raise HTTPException(status_code=502, detail="Provider returned an unexpected response shape.")
    return payload


@app.get("/")
async def root() -> dict[str, str]:
    return {"name": "DropZone Data API", "status": "ok"}


@app.get("/health")
async def health() -> dict[str, Any]:
    return {
        "status": "ok",
        "version": APP_VERSION,
    }


@app.get("/v1/player/{uid}")
async def player(
    uid: str,
    region: str = Query(default="IND", min_length=2, max_length=5),
    include_career: bool = Query(default=False),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    if not GATEWAY_TOKEN:
        raise HTTPException(status_code=503, detail="Gateway authentication is not configured.")
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Unauthorized.")
    supplied = authorization.removeprefix("Bearer ").strip()
    if not supplied or not hmac.compare_digest(supplied, GATEWAY_TOKEN):
        raise HTTPException(status_code=401, detail="Unauthorized.")
    uid, region = validate_identity(uid, region)
    cache_key = f"{region}:{uid}:{int(include_career)}"
    cached = _cache.get(cache_key)
    now = time.time()
    if cached and cached[0] > now:
        return {**cached[1], "cache": "hit"}

    if not GAMESKINBO_KEY:
        raise HTTPException(
            status_code=503,
            detail="GamesKinbo is not configured. Add GAMESKINBO_API_KEY to the Render service environment.",
        )

    profile = await provider_get(
        f"{GAMESKINBO_BASE}/ff-info/get",
        {"x-api-key": GAMESKINBO_KEY},
        {"uid": uid, "region": region},
    )
    result: dict[str, Any] = {
        "success": True,
        "uid": uid,
        "region": region,
        "provider": "gameskinbo",
        "retrieved_at": int(time.time()),
        "profile": profile,
        "career": None,
        "career_status": "not_requested",
        "cache": "miss",
    }

    if include_career:
        if not COMMUNITY_KEY:
            result["career_status"] = "not_configured"
        else:
            try:
                career = await provider_get(
                    f"{COMMUNITY_BASE}/stats",
                    {"x-api-key": COMMUNITY_KEY, "User-Agent": os.getenv("FF_API_USER_AGENT", "DropZone/1.0")},
                    {"uid": uid, "region": "ind" if region == "IND" else "br" if region in {"BR", "US"} else "sg"},
                )
                result["career"] = career
                result["career_provider"] = "free_fire_community"
                result["career_status"] = "available"
            except HTTPException as exc:
                # Career stats are optional: never make a working profile fail because this provider is unavailable.
                result["career_status"] = "unavailable"
                result["career_message"] = exc.detail

    _cache[cache_key] = (now + CACHE_TTL, result)
    return result


@app.get("/v1/leaderboard")
async def leaderboard(
    region: str = Query(default="IND", min_length=2, max_length=5),
    mode: str = Query(default="br", pattern="^(br|cs)$"),
) -> dict[str, Any]:
    region = region.strip().upper()
    if not _region_re.fullmatch(region):
        raise HTTPException(status_code=422, detail="Invalid region code.")
    # Neither configured provider documents a supported global India Top-100 endpoint.
    return {
        "success": True,
        "region": region,
        "mode": mode,
        "scope": "tracked_players",
        "entries": [],
        "message": "Use the Neon-backed DropZone leaderboard for tracked players. No verified global Top-100 provider is configured.",
    }
