# Free Fire data-source research

Research snapshot: 13 December 2026. This document records source suitability, not an endorsement.

## Current decision

- **Player profile and career stats:** Free Fire Community API is the preferred documented source. It requires a server-side API key. No production key is currently configured in DropZone.
- **No-key profile candidates:** FreeFireInfo and NFTOKEN both returned HTTP 404 during live production tests. They are not selected.
- **Global India leaderboard:** no verified working public provider was found. FreeFire FWX returned HTTP 404. HL Gaming documents a BR/CS Top-100 API but says the service is paused and India is unavailable.
- **DropZone leaderboard:** implemented as a Neon-backed BR/CS ranking of players whose real profiles have been successfully tracked on DropZone. It is not the global Garena Top 100.
- **Game art:** a community GitHub CDN is used for selected player/item icons with attribution. The repository licence does not automatically grant rights to Garena-owned game artwork; see asset notes.

## Provider summary

| Provider | Data | Authentication / cost | Live result | Decision |
|---|---|---|---|---|
| Free Fire Community API | Profile, rank, guild, BR career stats, images | API key; Trial playground is not production access; limited Trial Pass and paid quota plans | Not tested because no key is configured | Preferred documented player provider |
| FreeFireInfo (PRINCE-LKTEAM) | Profile, BR/CS career stats, search | README advertises no-key Render host | HTTP 404 from production backend | Rejected |
| NFTOKEN | Profile and ban-check data | README advertises no-key access | HTTP 404 from production backend | Rejected |
| FreeFire FWX | BR/CS stats and regional leaderboard docs | Public beta host | HTTP 404 / APP_NOT_FOUND | Rejected |
| HL Gaming Top-100 | BR/CS Top-100 | API key; docs list 25 free requests/day | Provider says API paused and India unavailable | Not viable for India today |
| FFDATA | Player details; overview claims regional leaderboard | Bearer key and credit-based billing | No key; no verifiable public Top-100 endpoint found | Candidate only; do not buy credits until vendor confirms endpoint and quota |
| SiamBhau FreeFireApi | Player info/stats and account actions | Key workflow; documented base URL is HTTP | Not tested | Rejected for production because documented transport is not HTTPS and API includes account/token operations |
| WalkerZ hosted API | BR/CS leaderboards | Public service uses account credential/token pool in source | Not tested | Rejected; DropZone will not use or collect game credentials |

## Production smoke tests

On 13 December 2026, the deployed DropZone backend was called directly:

- freefireinfo-zy9l.onrender.com profile/stat routes: HTTP 404.
- freefirefwx-beta.squareweb.app version and India leaderboard routes: HTTP 404, APP_NOT_FOUND.
- api2.nftoken.info health/profile routes: HTTP 404.
- Free Fire Community API: not tested; no API key was configured.
- Neon: Vercel environment contains empty integration placeholders; no working DATABASE_URL is configured.

These tests are why DropZone no longer silently assumes a no-key provider is operational.

## Free Fire Community API key setup

1. Open https://developers.freefirecommunity.com/en/pricing.
2. Review the Trial Pass and monthly quota plans.
3. Register/sign in to the developer platform.
4. Create an API key in the dashboard.
5. Add it to Vercel as FF_API_KEY for Production and Preview. Do not put it in client-side code or commit it to GitHub.
6. Use FF_PROVIDER=community.
7. Test with a real Indian UID through /api/provider-health?uid=YOUR_UID&region=IND.

Current published documentation describes a playground-only Trial (not production), a limited Trial Pass, a Beginner quota of 3,000 requests/month and Developer quota of 12,000/month. The current pricing page does not clearly expose an INR price in its plan table. Check the dashboard before purchasing.

## What DropZone can honestly provide

- Player profile and supported BR career statistics once the documented API key is configured.
- BR/CS tracked-player leaderboards once Neon is connected and real profiles have been stored.
- No official global India Top-100 ranking until a provider offers a live, documented, permitted India endpoint.
- No match-by-match history until a provider exposes a supported match-history feed.

See the full API study and Free Fire assets and licensing for the detailed evaluation.
