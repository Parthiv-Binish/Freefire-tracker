# DropZone — Free Fire API and leaderboard study

Research date: 13 December 2026. Provider marketing claims are not an SLA or a guarantee of uptime.

## Executive decision

**GamesKinbo is the preferred free player-profile/rank provider** because it documents India support, a no-credit-card free tier and a single player lookup returning account, BR/CS rank, guild and equipped-item data.

**Free Fire Community API is the optional career-statistics provider** because it documents BR Solo/Duo/Squad career statistics. Its free Trial is playground-only; production use needs a Trial Pass or paid quota plan.

No verified live public India global Top-100 provider was found. DropZone therefore has a Neon-backed BR/CS leaderboard of profiles tracked on DropZone. It is not the global Garena Top 100.

The researched providers do not document a supported match-by-match history feed. DropZone will not invent matches, kills, wins, K/D or leaderboard entries.

## Provider comparison

| Provider | Profile and rank | Career stats | Global BR/CS leaderboard | India | Free access | Decision |
|---|---|---|---|---|---|---|
| GamesKinbo | Yes: profile, BR/CS rank points, guild, equipment, pet | Career match totals not established in docs | No documented endpoint | Yes | Free plan: 100 calls/month, 5/minute, no card | Primary profile/rank source |
| Free Fire Community API | Yes | BR Solo/Duo/Squad | Not documented | Yes | Playground only for free; Trial Pass and paid quota plans for production | Optional stats source |
| FreeFireInfo / PRINCE-LKTEAM | Yes | BR/CS | Not documented | Advertises IND | Public Render host | Rejected after live HTTP 404 |
| NFTOKEN | Profile/ban check | Not documented | No | Claims auto-region | No key claimed | Rejected after live HTTP 404 |
| FreeFire FWX | Yes | BR/CS | Docs list rank/pass endpoints | India listed in docs | Public beta host | Rejected after live HTTP 404 |
| HL Gaming Top-100 | Ranked entries | Top-100 performance fields | BR and CS Top 100 | India currently unavailable | Docs list 25 calls/day | Paused; not viable for India today |
| FFDATA | Player details | Detailed player data | Overview claims regional leaderboards; exact route not documented | IND default | Bearer key, credit-based | Candidate only; verify endpoint/quota first |
| SiamBhau FreeFireApi | Yes | Advertises stats | Not established | Multiple regions claimed | Key workflow; documented base is HTTP | Rejected for production |
| WalkerZ hosted API | Yes | BR/CS endpoints | BR/CS leaderboard | Region handling in source | Public service uses account credential/token pool | Rejected; no game credentials will be collected |

## 1. GamesKinbo — recommended free profile/rank API

- Website and pricing: https://api.gameskinbo.com/
- Login / key dashboard: https://api.gameskinbo.com/login
- Documentation: https://api.gameskinbo.com/documentation
- Base URL: https://api.gameskinbo.com
- Endpoint: GET /ff-info/get?uid=PLAYER_UID&region=IND
- Authentication: x-api-key header.
- Free plan shown on the provider homepage: 100 calls/month, 5 requests/minute, basic support, no credit card required.
- Basic plan shown: USD 1.90/month for 3,000 calls; Pro: USD 4.90/month for 10,000 calls.
- Docs' usage example also shows a 100-call free quota. Use the dashboard's live usage counter as the source of truth.

The example response includes:
- AccountInfo: account name, level, EXP, region, likes, creation time, last login and season.
- AccountProfileInfo: BR max rank and points, CS max rank and stars/points.
- EquippedItemsInfo: avatar, banner, outfit, weapons, skills and Booyah Pass items.
- GuildInfo, GuildOwnerInfo, PetInfo, SocialInfo and CreditScoreInfo.

It is a strong free source for the profile and ranked identity part of DropZone. The public docs do not establish match totals, kills, wins, K/D, match history or a global leaderboard endpoint.

### Get a free API key

1. Open https://api.gameskinbo.com/login.
2. Register/sign in to the GamesKinbo dashboard.
3. Choose the Free plan; the homepage says no credit card is required.
4. Copy the API key from the dashboard.
5. In Vercel → DropZone project → Settings → Environment Variables, add GAMESKINBO_API_KEY for Production (and Preview if needed).
6. Keep FF_PROVIDER=gameskinbo.
7. Redeploy the latest production build.
8. Test a real India UID at /api/provider-health?uid=YOUR_UID&region=IND.

Never paste the key into GitHub, client-side code or a public URL. Do not send it in chat; configure it directly in Vercel.

## 2. Free Fire Community API — optional career statistics

- Docs: https://docs.freefirecommunity.com/
- Developer portal: https://developers.freefirecommunity.com/en
- Pricing: https://developers.freefirecommunity.com/en/pricing
- Base URL: https://developers.freefirecommunity.com/api/v1
- Authentication: x-api-key header plus a custom User-Agent of at least 10 characters.
- GET /info?region=ind&uid=UID: account profile, rank, badges, guild, pet, equipped items and season data.
- GET /stats?region=ind&uid=UID: BR Solo, Duo and Squad career statistics.
- GET /image?itemID=ITEM_ID: game image/icon endpoint. Current pricing places game assets in a higher plan.

Current documentation lists a Trial playground (no production key), a one-time Trial Pass of 500 requests, Beginner 5,000/month, Developer 15,000/month and Pro 50,000/month. The Trial is not production access; check the provider dashboard for current price before purchase.

This provider can add BR career statistics, but its docs do not establish a global leaderboard or match-by-match history. It is optional; GamesKinbo is the free primary profile/rank provider.

## 3. Global leaderboard research

### HL Gaming Top-100

- Docs: https://www.hlgamingofficial.com/p/free-fire-leaderboard-api.html
- Endpoint schema documents top 100 players for BR or CS and fields such as avatar, banner, level, likes, rank score, position, matches and win/kill performance.
- Docs list a free tier of 25 requests/day.
- The same page currently says the API is paused and India is unavailable.
- Do not configure a production dependency or buy access until the provider confirms reactivation and India coverage.

### FreeFire FWX

- Docs: https://github.com/lucasribeiroxzz/FreeFire-Api-Docs
- Documented India route: GET /api/leaderboard?region=ind.
- DropZone called the live version and India leaderboard routes on 13 December 2026. Both returned HTTP 404 with APP_NOT_FOUND.
- Rejected as a live source.

### FFDATA

- Docs: https://ffdata-web.vercel.app/docs
- Requires Bearer API key and credit-based billing.
- Overview claims regional leaderboards, but public docs surfaced player/workshop routes and did not establish a specific Top-100 endpoint or free credit allocation.
- Do not buy credits until the vendor confirms exact route, India support, quota and display/storage terms.

## 4. No-key providers tested and rejected

- FreeFireInfo / PRINCE-LKTEAM: production profile/stat requests returned HTTP 404.
- NFTOKEN: production health/profile requests returned HTTP 404.
- FreeFire FWX: production version/leaderboard requests returned HTTP 404.
- SiamBhau: documented base URL is plain HTTP and the service includes account/token operations; do not send keys or credentials over unencrypted HTTP.
- WalkerZ: public source shows leaderboard requests rely on UID/password credential pools and external token refresh. DropZone will not use this pattern or collect game passwords, guest credentials or JWTs.

## 5. DropZone backend architecture

- GET /api/players/:uid?region=IND — GamesKinbo profile/rank API (requires GAMESKINBO_API_KEY).
- GET /api/leaderboard?region=IND&mode=br|cs — Neon-backed ranking of profiles successfully tracked by DropZone.
- GET /api/provider-health?uid=PLAYER_UID&region=IND — tests Neon and the configured player provider.\n- GET /api/provider-usage — reads GamesKinbo monthly quota without exposing the key.
- GET /api/assets/:itemId — optional Free Fire Community asset proxy; requires its API key and an asset-enabled plan. Public item CDN is used first for supported icons.

Backend rules:
- Keep API keys server-side.
- Validate UID and requested region.
- Validate provider response shape before storing.
- Preserve provider and retrieval timestamp.
- Never turn missing fields into zero.
- Only rank accounts with real stored rank points.
- Label tracked-player rankings separately from global rankings.
- Do not invent match history or career metrics absent from the provider.
- Never request game passwords, guest credentials, access tokens or JWTs.

## 6. Production smoke-test findings

The deployed Vercel backend was queried directly on 13 December 2026:
- FreeFireInfo profile/stat routes: HTTP 404.
- FreeFire FWX version and India leaderboard routes: HTTP 404 / APP_NOT_FOUND.
- NFTOKEN health/profile routes: HTTP 404.
- GamesKinbo: not live-tested because no API key is configured.
- Free Fire Community API: not live-tested because no API key is configured.
- Neon: Vercel Marketplace provisioned a dedicated free Neon project; initial schema migration applied and public tables verified.

The Vercel backend itself is reachable and returns structured errors. Provider credentials and database provisioning remain the blockers.

## 7. What is needed to complete the live product

1. Create a free GamesKinbo key and configure GAMESKINBO_API_KEY in Vercel.
2. Neon is now connected and the initial migration is applied; verify the deployed connection using /api/provider-health.
3. Test at least five consenting Indian UIDs.
4. Confirm GamesKinbo's terms for caching, persistence and public display.
5. Add Free Fire Community API only if BR Solo/Duo/Squad match stats are needed beyond GamesKinbo rank/profile data.
6. Add a global India Top-100 feed only after a provider offers a live, documented, permitted endpoint.
7. Add match history only when a supported feed is documented.

See FREEFIRE-ASSETS.md for free item CDN sources and licensing cautions.
