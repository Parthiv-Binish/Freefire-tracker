# Free Fire data-source research

Research snapshot: 13 December 2026.

## Current decision

- **Primary profile/rank provider:** GamesKinbo Free Fire Info API. Its homepage advertises a free plan with 100 requests/month, 5 requests/minute and no credit card. It supports India and returns account, BR/CS rank points, guild, pet and equipped-item data.
- **Optional career-stat provider:** Free Fire Community API. It documents BR Solo/Duo/Squad career statistics, but production access requires a Trial Pass or paid plan; the free Trial is playground-only.
- **DropZone leaderboard:** Neon-backed BR/CS ranking of real profiles tracked on DropZone. This is not the global Garena Top 100.
- **Global India Top-100:** no verified working public source was found. HL Gaming says its API is paused and India is unavailable; FreeFire FWX returned 404.
- **Assets:** selected item/avatar icons load from the ShahGCreator GitHub CDN with attribution. Game art rights remain with their respective owners; see FREEFIRE-ASSETS.md.

## Provider summary

| Provider | Data | Free access / authentication | Live result | Decision |
|---|---|---|---|---|
| GamesKinbo | Profile, BR/CS rank points, guild, pet, equipment | Free key; 100 calls/month, 5/min, no card | Not tested; no key configured | Primary |
| Free Fire Community API | Profile, BR Solo/Duo/Squad stats, assets | Playground only; production Trial Pass/paid quotas | Not tested; no key configured | Optional career stats |
| FreeFireInfo / PRINCE-LKTEAM | Profile, BR/CS stats | Public Render host | HTTP 404 | Rejected |
| NFTOKEN | Profile / ban check | No-key claim | HTTP 404 | Rejected |
| FreeFire FWX | Regional leaderboard | Public beta host | HTTP 404 / APP_NOT_FOUND | Rejected |
| HL Gaming Top-100 | BR/CS Top-100 | API key; docs list 25 free calls/day | API paused; India unavailable | Not viable for India today |
| FFDATA | Player details; overview claims leaderboard | Bearer key, credit-based | No key; exact Top-100 route not verified | Candidate only |
| SiamBhau | Player/stats/account endpoints | Key workflow, documented base is HTTP | Not tested | Rejected for production |
| WalkerZ | BR/CS leaderboard | Source uses UID/password token pool | Not tested | Rejected; no game credentials used |

## Production smoke tests

On 13 December 2026, the deployed DropZone backend was called directly:

- FreeFireInfo profile/stat routes: HTTP 404.
- FreeFire FWX version and India leaderboard routes: HTTP 404 / APP_NOT_FOUND.
- NFTOKEN health/profile routes: HTTP 404.
- GamesKinbo: not tested because no key is configured.
- Free Fire Community API: not tested because no key is configured.
- Neon: connected to the Vercel project; initial schema migration applied and tables verified.

## Free GamesKinbo key setup

1. Open https://api.gameskinbo.com/login.
2. Register/sign in.
3. Select the Free plan (provider homepage says no card required).
4. Copy the API key.
5. Add GAMESKINBO_API_KEY in Vercel project Environment Variables for Production.
6. Keep FF_PROVIDER=gameskinbo and redeploy.
7. Test a real India UID at /api/provider-health?uid=YOUR_UID&region=IND.

The homepage lists 100 calls/month and 5/minute; use the dashboard usage counter as the final quota authority. Never expose the key in GitHub or browser code.

## What DropZone can honestly provide

- Profile, account level, likes, guild, BR/CS rank points and equipped items with GamesKinbo.
- BR Solo/Duo/Squad career stats if the optional Free Fire Community API is configured.
- BR/CS tracked-player rankings after real profiles have been stored in the connected Neon database.
- No global India Top-100 ranking until a provider offers a live, documented, permitted endpoint.
- No match-by-match history until a provider exposes a supported feed.

See API-STUDY-2026-12.md for the detailed comparison and FREEFIRE-ASSETS.md for asset sources/licensing.
