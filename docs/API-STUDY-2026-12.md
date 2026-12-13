# DropZone — Free Fire API and leaderboard study

Research date: 13 December 2026. This is a technical evaluation, not a guarantee of provider availability or legal authorization.

## Executive decision

There is no verified official public Garena player-statistics API for third-party tracker websites. DropZone must therefore distinguish documented community APIs from reverse-engineered or unofficial feeds.

The current architecture uses two separate data paths:

- Player profile and career statistics: Free Fire Community API (documented, API key required) or an explicitly selected experimental fallback.
- Regional BR rank leaderboard: FreeFire FWX community endpoint, which documents an India leaderboard endpoint but has not yet passed DropZone's live uptime/response test.

A profile lookup provider cannot automatically be assumed to provide a leaderboard, match history, or live match feed.

## Provider matrix

| Provider | Profile | Career stats | Leaderboard | India | Key / quota | Decision |
|---|---|---|---|---|---|---|
| Free Fire Community API | Yes: /info | Yes: /stats (BR Solo/Duo/Squad) | Not documented | Yes: ind | API key; current pricing page lists 3,000/month Beginner and 12,000/month Developer | Best documented profile/stats source |
| FreeFire FWX community API | Yes: /api/info_player | Yes: /api/stats (BR/CS) | Yes: /api/leaderboard?region=ind and pass leaderboard | Docs list India for leaderboard; verify other endpoints individually | Public documented endpoint; no reliable quota/SLA found | Experimental leaderboard source |
| PRINCE-LKTEAM Free-Fire-API | Yes: /api/v1/player-profile | Yes: /api/v1/player-stats (BR/CS) | Not documented | Advertises IND | Public Render host; availability uncertain | Experimental profile fallback |
| HL Gaming Top-100 API | Yes: ranked entries | Not a general player history API | BR/CS Top 100 | **India unavailable** in documentation | Free tier listed as 25 calls/day | Rejected for India; page also says API paused |
| NFTOKEN API | Full profile (rank, guild, likes, outfit) | Not documented | No documented leaderboard | IND listed | No key | Temporary profile-only fallback; reverse-engineered and no SLA |
| Free Fire Community GitHub forks | Varies | Varies | Varies | Varies | Mixed | Inspect source, terms and maintainer activity before use |

### 1. Free Fire Community API — preferred profile provider

- Docs: https://docs.freefirecommunity.com/
- Developer portal: https://developers.freefirecommunity.com/en
- Pricing: https://developers.freefirecommunity.com/en/pricing
- Base URL: https://developers.freefirecommunity.com/api/v1
- Authentication: `x-api-key` header, server-side only.
- A custom `User-Agent` header is required by the current docs.
- `GET /info?region=ind&uid=...`: account details, rank, badges, guild, pet, equipped items, credit score and season information.
- `GET /stats?region=ind&uid=...`: BR Solo, Duo and Squad career stats.
- `GET /image?itemID=...`: binary item/avatar/icon image. The pricing page currently places Game Assets/Images in the Developer plan, not Beginner.
- It does not document a top-player leaderboard endpoint or match-by-match history.

**Current published plans (check the portal before purchase):**
- Trial playground: 10 test calls/day, sample responses only, no API key and no production usage.
- Trial Pass: 300 requests for 24 hours.
- Beginner: 3,000 requests/month, 30/min, profile/stats/ban/wishlist.
- Developer: 12,000 requests/month, 60/min, adds game assets and Craftland.
- Pricing page does not expose a clear monthly INR amount in the rendered plan table. Do not assume a price.

**Key acquisition steps:**
1. Open https://developers.freefirecommunity.com/en/pricing.
2. Use the API Playground to inspect the response shape; it is sample/testing access, not production.
3. Register/sign in through the Developer Platform.
4. Select a Trial Pass for a limited real endpoint validation, or Beginner for sustained profile/stats access.
5. Create/copy the API key in the dashboard.
6. Add it to Vercel as `FF_API_KEY` (Production and Preview as needed); set `FF_PROVIDER=community`.
7. Never paste the key in chat, GitHub, a client-side variable, or a URL. If exposed, rotate it.

**Budget note:** There is no production-grade, unlimited free API key confirmed by this research. The playground is free but does not provide production credentials.

### 2. FreeFire FWX — leaderboard candidate

- Documentation repository: https://github.com/lucasribeiroxzz/FreeFire-Api-Docs
- Documented API base: https://freefirefwx-beta.squareweb.app
- Regional rank list: `GET /api/leaderboard?region=ind`
- Regional pass list: `GET /api/leaderboard_pass?region=ind`
- Stats: `GET /api/stats?id=UID&region=REGION&mode=br|cs`
- Profile: `GET /api/info_player?uid=UID&region=REGION`
- Docs state leaderboard/pass regions currently include `br` and `ind`.
- The docs describe a read-only ranking response containing player ID, nickname, position and points.
- The public docs are a community-maintained API reference, not a provider SLA, signed data contract or official Garena endorsement.
- Some other routes in the same API documentation handle game login, guest credentials, JWTs, wishlist mutations and account changes. DropZone must not use those routes or collect any game credentials.

**Status:** The DropZone server adapter has been added for the documented regional rank/pass endpoints. It must still pass a live India response check before the leaderboard can be marked operational.

### 3. NFTOKEN — no-key profile candidate (rejected after live test)\n\n- Repo/docs: https://github.com/ravi252/Freefireapi\n- Base: https://api2.nftoken.info\n- `GET /player-info?uid=UID` or `GET /get?uid=UID&region=IND`\n- The documentation claims no API key is required and returns rank points, account level, likes, guild and equipped outfit IDs.\n- It does not document BR/CS career statistics or a leaderboard endpoint.\n- It is a community-maintained reverse-engineered API with no published SLA or official Garena endorsement.\n- DropZone tested the provider from production; the documented endpoints returned HTTP 404. It is not selected.\n\n### 4. HL Gaming Official Top-100 API — not suitable for India right now

- Docs: https://www.hlgamingofficial.com/p/free-fire-leaderboard-api.html
- Requires a Developer UID and API key.
- Page lists 25 free leaderboard requests per 24 hours.
- The same page states the API is paused and that the India (IND) region is currently unavailable.
- Therefore it is not selected for DropZone India.

### 5. PRINCE-LKTEAM API — rejected after live test

- Repo: https://github.com/PRINCE-LKTEAM/Free-Fire-API
- Hosted base: https://freefireinfo-zy9l.onrender.com
- Docs advertise profile plus BR/CS stats.
- Hosted availability and rate limits are not guaranteed; no SLA or clear commercial-use rights are established.
- Do not treat a public Render URL as a reliable production service.

## Backend integration rules

- Provider keys are server-side environment variables only.
- Every provider response must be schema-checked before storage/rendering.
- Match the returned account UID to the requested UID.
- Keep provider name, retrieval time, HTTP status and latency.
- Cache leaderboard data for 60 seconds; avoid refetching on every visitor.
- Cache profile/stat data for a short documented period and retain provider timestamps.
- Never turn missing fields into zero.
- A leaderboard is a provider ranking only when the provider returns the ranking. A DropZone tracked-player list must be labelled separately.
- Do not invent recent matches. The researched APIs do not establish a supported public match-history feed.
- Do not ask users for Garena passwords, guest credentials, access tokens or JWTs.

## DropZone endpoints

- `GET /api/players/:uid?region=IND` — profile and available career stats.
- `GET /api/leaderboard?region=ind&mode=rank` — regional rank list.
- `GET /api/leaderboard?region=ind&mode=pass` — regional pass list.
- `GET /api/provider-health` — health check for the leaderboard upstream.
- `GET /api/assets/:itemId` — server-side image proxy; requires an API key and a plan that includes the assets endpoint.

## Verification still required

1. Test multiple consenting Indian UIDs against the selected profile provider.
2. Confirm real leaderboard data for India, response shape and timestamp.
3. Confirm provider terms for public display, caching and persistence.
4. Connect the dedicated Neon database before promising durable history.
5. Add automated smoke tests for healthy, empty, invalid and provider-down responses.


## Providers deliberately rejected

- **FreeFire FWX beta host:** the DropZone production backend was tested on 13 December 2026. The documented India leaderboard endpoint returned HTTP 404 with `APP_NOT_FOUND`; it is not a working source and must not be used for live rankings.
- **WalkerZ hosted API:** its public source code shows the leaderboard handler creates game-server JWTs using UID/password account credentials and a separate JWT service. It is a reverse-engineered token-pool design, not a clean public data API; DropZone will not depend on it or ask users for their game credentials.
- **SiamBhau FreeFireApi:** the README describes a free-key workflow, but its documented base URL is plain HTTP and its service includes account login, token extraction, email binding and account mutation endpoints. Do not send keys or user credentials over that HTTP base. It is not selected.


### 6. FFDATA — additional key-based candidate

- Docs: https://ffdata-web.vercel.app/docs
- Requires a Bearer API key; usage is credit-based (for example, basic player lookup costs 0.50 credits, detailed 2.50, full 5.00).
- Its overview claims regional leaderboards, but the publicly surfaced endpoint documentation clearly describes player and workshop routes; a specific supported Top-100 leaderboard route and free credit allocation could not be verified.
- Treat it as a candidate for a small paid proof-of-concept only after the vendor confirms the leaderboard route and free credit grant. Do not buy credits based only on the overview claim.
