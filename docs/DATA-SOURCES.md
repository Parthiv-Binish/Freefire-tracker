# Free Fire data-source research

Research snapshot: 13 December 2026. This is a technical evaluation, not an endorsement of any provider.

## Decision summary

**Do not assume a truly unlimited, reliable, production-grade free Free Fire API exists.** The GitHub projects found are either community-hosted proxies with uncertain uptime/rights, or code that interacts with internal game services and needs credentials/reverse engineering.

Recommended sequence:

1. Evaluate the GitHub-hosted no-key candidate below for a non-commercial prototype only.
2. Keep the documented Free Fire Community API as the more clearly documented provider option, subject to its trial/paid quota and written data-use terms.
3. Do not build production dependencies on private endpoints, credential collection or undocumented protocol reverse engineering.

## Candidate A — PRINCE-LKTEAM/Free-Fire-API

Repository: https://github.com/PRINCE-LKTEAM/Free-Fire-API

Published API base: https://freefireinfo-zy9l.onrender.com

README advertises:
- No API key for its public endpoints.
- Nickname/keyword search, minimum three characters.
- Default region IND and multiple region values.
- Player profile endpoint.
- BR and CS statistics endpoint.
- Render-hosted public service.

Example routes documented in its README:
- `GET /api/v1/search-players?keyword=NAME&server=IND`
- `GET /api/v1/player-stats?uid=UID&server=IND&gamemode=br&matchmode=CAREER`
- `GET /api/v1/player-profile?uid=UID&server=IND` (confirm exact route and parameters in the latest README before use)

### Assessment

**Best GitHub-discovered candidate for initial endpoint testing**, because its README explicitly advertises public/no-key access, nickname search and BR/CS stats.

However:
- The repository currently exposes a README rather than a self-hostable implementation.
- The hosted service is on Render; free instances may sleep and have cold starts.
- The README recommends a maximum of 60 requests/minute per IP and bursts up to 10 requests/second, while warning that rate policies may vary. Treat these as recommendations, not a guaranteed quota or SLA.
- The README explicitly warns that the service may have downtime, change or be discontinued without notice.
- Its example search request uses a US parameter while the sample response records show BR; region behavior must be verified.
- The repository currently contains a README rather than a self-hostable server implementation.
- The README describes educational/informational use and asks users to respect Garena's Terms; it does not provide a clear commercial-use licence.
- No production decision should be made until the API is tested with multiple known Indian UIDs and the owner confirms permitted use, caching, storage and public display.

Status: **Experimental only.** Do not treat this as a dependable production API or promise availability.

## Candidate B — Free Fire Community API

Documentation: https://docs.freefirecommunity.com/  
Developer platform: https://developers.freefirecommunity.com/en/docs

Published capabilities:
- India region code: `ind`.
- `/info` for player profile/rank/guild information.
- `/stats` for BR Solo, Duo and Squad career statistics.
- `/guild`, `/bancheck`, `/wishlist`, `/craftland`, and `/image`.
- API key via `x-api-key` header.
- Requires a custom User-Agent header.
- Server-side calls are recommended.

Published documentation currently lists a playground-only Trial, a Trial Pass with limited daily requests, and paid monthly quota plans. It is not unlimited free production access. Check the provider dashboard for the current exact quota and price before committing.

### Assessment

More complete and explicit documentation than the GitHub-hosted no-key candidate. Best option when reliability, schemas and server-side authentication matter, but production usage is quota-dependent.

Status: **Preferred documented provider**, pending live UID tests and written confirmation of storage, caching and public display rights.

## Candidate C — jinix6/free-ff-api

Repository: https://github.com/jinix6/free-ff-api  
Upstream source named in its README: https://github.com/0xMe/FreeFire-Api

The README describes a five-minute cache and profile, statistics, Craftland, wishlist and guild routes. It points to an upstream project that interacts with internal Free Fire APIs using compiled Protocol Buffers. The upstream repository is archived and requires account credentials in configuration.

### Assessment

Not recommended for DropZone production. It creates a dependency on internal/undocumented game interfaces, credential management and ongoing protocol compatibility. A public Render URL is not evidence of a supported or authorized API.

Status: **Do not integrate.**

## Candidate D — ravi252/Freefireapi

Repository: https://github.com/ravi252/Freefireapi

Its README advertises a no-key API at `api2.nftoken.info`, profile lookup and ban checks, and says it uses internal Garena endpoints and JWT handling.

### Assessment

Not selected. No-key access does not establish stable service, authorization, data rights or a production SLA. Internal endpoint dependencies need particular caution.

Status: **Research only; not a production dependency.**

## Candidate E — FreeFire FWX community API\n\nDocumentation repository: https://github.com/lucasribeiroxzz/FreeFire-Api-Docs\nHosted API base: https://freefirefwx-beta.squareweb.app\n\nThe documentation describes read-only India leaderboard endpoints:\n- `/api/leaderboard?region=ind`\n- `/api/leaderboard_pass?region=ind`\n- `/api/stats?id=UID&region=REGION&mode=br|cs`\n- `/api/info_player?uid=UID&region=REGION`\n\nThe India leaderboard is now the experimental DropZone leaderboard adapter. Its live availability and data accuracy still require smoke tests; the documentation is not an SLA. The same API also documents account login, tokens and account-mutation endpoints; DropZone must not use those.\n\nStatus: **Experimental leaderboard source; not yet production-verified.**\n\n## Candidate F — siambhau/FreeFireApi

Repository: https://github.com/siambhau/FreeFireApi

The README advertises a centralized API with a free player-info group, but requires an API key. The key request is routed through Telegram. The documented base URL is HTTP rather than HTTPS, and many other endpoint groups concern account actions or token operations.

### Assessment

Not suitable as a DropZone production dependency. Do not send account credentials, access tokens or passwords to third-party services. Do not use endpoints that mutate game accounts.

Status: **Not recommended.**

## Required provider acceptance tests

Before enabling a provider in production, test and record:

1. At least five known Indian UIDs, with permission from the account owners where appropriate.
2. Correct UID, nickname and IND region.
3. BR Solo, Duo and Squad fields and their meanings.
4. CS statistics only if actually returned and documented.
5. Invalid UID, missing UID, provider timeout and rate-limit behavior.
6. Repeated requests and observed cache/freshness behavior.
7. Whether provider terms permit storing normalized values and raw responses.
8. Whether public profile display and historical snapshots are permitted.
9. Current quota, pricing, request limits and support contact.
10. Whether a reliable status page or uptime history exists.

Do not use undocumented/private endpoints, account passwords, JWT generation, traffic interception or anti-bot bypasses.

## Source links

- PRINCE-LKTEAM API repository: https://github.com/PRINCE-LKTEAM/Free-Fire-API
- Free Fire Community API docs: https://docs.freefirecommunity.com/
- jinix6 repository: https://github.com/jinix6/free-ff-api
- 0xMe upstream: https://github.com/0xMe/FreeFire-Api
- ravi252 repository: https://github.com/ravi252/Freefireapi
- siambhau repository: https://github.com/siambhau/FreeFireApi
\n\n## New research\n\nSee [API and leaderboard study](API-STUDY-2026-12.md) and [Free Fire assets and licensing](FREEFIRE-ASSETS.md) for current provider comparisons, API-key acquisition, quota notes, leaderboard limitations and asset provenance.\n