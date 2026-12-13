# DropZone — Free Fire API and leaderboard study

Research date: 13 December 2026. This is a technical evaluation, not a guarantee of provider availability or legal authorization.

## Executive decision

No verified official public Garena player-statistics API was found. Community providers expose different subsets of player data, and their availability can change.

The current DropZone architecture separates:

- Player profile and career statistics: Free Fire Community API (documented, API key required).
- BR/CS tracked-player leaderboard: Neon-backed ranking of profiles successfully stored by DropZone. This is not the global Garena Top 100.
- Global India Top-100: unavailable until a provider exposes a live, documented, permitted India endpoint.
- Match history: unavailable; the researched providers do not document a supported match-by-match history feed.

## Provider comparison

| Provider | Profile | Career stats | BR/CS global leaderboard | India | Key / quota | Decision |
|---|---|---|---|---|---|---|
| Free Fire Community API | Yes | BR Solo/Duo/Squad | Not documented | Yes | API key; limited Trial Pass and paid monthly quotas | Preferred documented profile/stats source |
| FreeFireInfo (PRINCE-LKTEAM) | Yes | BR/CS | Not documented | Advertises IND | README advertises no-key Render host | Rejected after live HTTP 404 |
| NFTOKEN | Yes, profile and ban-check | Not documented | No | Claims auto-region | No key claimed | Rejected after live HTTP 404 |
| FreeFire FWX | Yes | BR/CS | Docs list rank/pass endpoints | India listed for leaderboard | Public beta host; no SLA | Rejected after live HTTP 404 |
| HL Gaming Top-100 | Yes / ranked entries | Top-100 data | BR and CS Top 100 | India currently unavailable | API key; docs list 25 free calls/day | Paused; not viable for India today |
| FFDATA | Yes | Player details | Overview claims regional leaderboards; exact endpoint not documented in public docs | IND default for player API | Bearer key and credit-based billing | Candidate only; no purchase until vendor confirms endpoint and free credits |
| SiamBhau FreeFireApi | Yes | Advertises stats | Not established | Multiple regions claimed | API key; documented base is HTTP | Rejected for production |
| WalkerZ hosted API | Yes | BR/CS endpoints | BR/CS leaderboard | Region handling in source | Public service uses account credential/token pool | Rejected; no game credentials will be collected |

## 1. Free Fire Community API — preferred profile provider

- Docs: https://docs.freefirecommunity.com/
- Developer portal: https://developers.freefirecommunity.com/en
- Pricing: https://developers.freefirecommunity.com/en/pricing
- Base URL: https://developers.freefirecommunity.com/api/v1
- Authentication: x-api-key header, server-side only.
- Current docs also require a custom User-Agent header.
- GET /info?region=ind&uid=UID: account details, rank, badges, guild, pet, equipped items, credit score and season information.
- GET /stats?region=ind&uid=UID: BR Solo, Duo and Squad career statistics.
- GET /image?itemID=ITEM_ID: image asset endpoint. Current pricing places game assets/images in the Developer plan.
- No documented global leaderboard endpoint or match-by-match history endpoint was found.

### Current published access levels

- Trial playground: 10 test calls/day; sample/testing access only, not production.
- Trial Pass: 300 requests for 24 hours.
- Beginner: 3,000 requests/month, 30/minute; profile/stats/ban/wishlist.
- Developer: 12,000 requests/month, 60/minute; adds game assets and Craftland.
- The current pricing page does not clearly expose a monthly INR amount in the rendered plan table. Confirm the actual price at checkout before purchasing.

There is no confirmed unlimited free production API key. The playground is free but is not production access.

### How to obtain and configure a key

1. Open https://developers.freefirecommunity.com/en/pricing.
2. Review the Trial Pass and monthly quota plans.
3. Register or sign in to the Developer Platform.
4. Create/copy an API key from the dashboard.
5. Add it to Vercel as FF_API_KEY for Production and Preview.
6. Set FF_PROVIDER=community.
7. Never paste the key into chat, GitHub, client-side JavaScript or a URL. Rotate it if exposed.
8. Run a live test using /api/provider-health?uid=YOUR_UID&region=IND.

The key has not been created on the user's account and is not configured in Vercel. DropZone currently returns a clear missing-key error rather than pretending a no-key source works.

## 2. FreeFire FWX — rejected after production test

- Documentation repository: https://github.com/lucasribeiroxzz/FreeFire-Api-Docs
- Hosted base: https://freefirefwx-beta.squareweb.app
- Documented endpoints:
  - GET /api/leaderboard?region=ind
  - GET /api/leaderboard_pass?region=ind
  - GET /api/stats?id=UID&region=REGION&mode=br|cs
  - GET /api/info_player?uid=UID&region=REGION
- Documentation lists India for leaderboard/pass routes.
- DropZone called the live version and India leaderboard routes on 13 December 2026. Both returned HTTP 404 with APP_NOT_FOUND.
- The same API docs also describe account login, tokens and account-mutation endpoints. DropZone will not use those routes or collect game credentials.

Status: rejected as a live data source.

## 3. HL Gaming Official Top-100 API — paused

- Docs: https://www.hlgamingofficial.com/p/free-fire-leaderboard-api.html
- Documents BR/CS Top-100 data and a free tier of 25 requests/day.
- The same page says the API is paused and India is currently unavailable.
- Do not build a production dependency or buy access until the provider confirms reactivation and India coverage.

## 4. FFDATA — additional key-based candidate

- Docs: https://ffdata-web.vercel.app/docs
- Player API: https://ffdata-web.vercel.app/docs/player
- Requires Bearer API key.
- Published credit cost for player lookups: 0.50 credits (basic), 2.50 (detailed), 5.00 (full).
- Overview claims regional leaderboards, but the publicly surfaced endpoint documentation clearly describes player and workshop routes. A specific supported Top-100 route and free credit allocation could not be verified.
- The provider terms say API usage is credit-based, keys can be revoked, and there is no absolute uptime guarantee.
- Treat it as a candidate only after the vendor confirms the exact leaderboard route, India support, free credit grant and storage/display rights. Do not buy credits based only on the overview claim.

## 5. No-key alternatives tested and rejected

### FreeFireInfo / PRINCE-LKTEAM

- Repository: https://github.com/PRINCE-LKTEAM/Free-Fire-API
- Hosted base: https://freefireinfo-zy9l.onrender.com
- README advertises profile, BR/CS stats and India region.
- Production DropZone requests to the documented profile/stat endpoints returned HTTP 404.
- No SLA or clear commercial-use licence was established.

### NFTOKEN

- Repository: https://github.com/ravi252/Freefireapi
- Hosted base: https://api2.nftoken.info
- README advertises no-key profile and ban-check endpoints.
- Production health/profile requests returned HTTP 404.
- No SLA or official Garena endorsement is established.

### SiamBhau

- Repository: https://github.com/siambhau/FreeFireApi
- The README advertises a free-key workflow but documents a plain HTTP base URL and multiple account/token operations.
- Do not send API keys or account credentials over an unencrypted HTTP endpoint. Not selected.

### WalkerZ

- Repository: https://github.com/DarkForceFREEFIRE/WalkerZ
- Its public source shows a leaderboard handler that obtains game-server JWTs through UID/password account credentials and a separate token service.
- This is a reverse-engineered credential/token-pool design, not a clean documented data API. DropZone will not use it or ask players for game credentials.

## 6. Production smoke-test findings

The live Vercel backend was queried directly on 13 December 2026:

- FreeFireInfo profile/stat requests: HTTP 404.
- FreeFire FWX version and India leaderboard requests: HTTP 404 / APP_NOT_FOUND.
- NFTOKEN health/profile requests: HTTP 404.
- Free Fire Community API: not live-tested because no API key is configured.
- Neon: Vercel has empty integration placeholders; no working DATABASE_URL is configured.

The Vercel backend itself is reachable and returns structured errors. The upstream data services and database are the blockers.

## 7. DropZone backend design

- GET /api/players/:uid?region=IND — documented profile/stats provider; requires FF_API_KEY.
- GET /api/leaderboard?region=IND&mode=br|cs — Neon-backed ranking of tracked DropZone players.
- GET /api/provider-health?uid=PLAYER_UID&region=IND — tests Neon connectivity and the configured profile/stats provider.
- GET /api/assets/:itemId — optional server-side image proxy; requires an asset-enabled provider plan.

Backend rules:

- Keep provider keys server-side.
- Validate UID and returned account ID.
- Validate provider response schemas.
- Preserve provider name and retrieval timestamp.
- Never turn missing fields into zero.
- Cache short-lived profile/stat results and leaderboard queries.
- Only rank accounts with actual stored rank points.
- Label DropZone tracked players separately from official/global rankings.
- Do not invent match history or global leaderboard entries.
- Never request game passwords, guest credentials, access tokens or JWTs.

## 8. What is needed to complete the live product

1. Configure FF_API_KEY from the Free Fire Community developer dashboard.
2. Connect a dedicated Neon database and apply database/migrations/0001_initial.sql.
3. Test at least five consenting Indian UIDs.
4. Confirm provider terms for caching, persistence and public display.
5. Re-test the API health endpoint and real BR/CS responses.
6. Only add a global India leaderboard when a provider can return real, permitted India rankings.
7. Add match history only when a supported feed is documented.

See FREEFIRE-ASSETS.md for asset sources and licensing cautions.
