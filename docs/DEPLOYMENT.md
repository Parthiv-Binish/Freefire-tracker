# Vercel deployment

## Before deployment

1. Create a dedicated Neon project named `dropzone`.
2. Apply `database/migrations/0001_initial.sql`.
3. Copy the pooled Neon connection string.
4. Validate the selected Free Fire provider against real Indian UIDs.
5. Confirm provider caching, storage and public-display terms.

See [Neon setup](NEON-SETUP.md) and [data-source research](DATA-SOURCES.md).

## Deploy

1. Import `Parthiv-Binish/Freefire-tracker` into Vercel.
2. Select the Next.js framework preset.
3. Use the repository root as the project root.
4. Add the environment variables below to Preview and Production.
5. Deploy.

## Environment variables

Required:
- `DATABASE_URL`: Neon pooled connection string.
- `DROPZONE_GATEWAY_TOKEN`: generate a random 32+ byte secret and set the exact same value in Vercel and Render. The Next.js player route sends it to the private FastAPI gateway.
- `DROPZONE_ADMIN_TOKEN`: separate random 32+ byte secret for admin-only provider diagnostics in Vercel.

For the experimental GitHub-discovered provider:
- `FF_PROVIDER=freefireinfo`
- `FF_FREEFIREINFO_BASE_URL=https://freefireinfo-zy9l.onrender.com`

For the documented provider:
- `FF_PROVIDER=community`
- `FF_API_BASE_URL=https://developers.freefirecommunity.com/api/v1`
- `FF_API_KEY`
- `FF_API_USER_AGENT`

Never add secrets to `NEXT_PUBLIC_*` variables or commit them to Git.

For Windows PowerShell, generate each secret separately with:

```powershell
$bytes = New-Object byte[] 32
[Security.Cryptography.RandomNumberGenerator]::Fill($bytes)
[Convert]::ToHexString($bytes).ToLower()
```

Set `DROPZONE_GATEWAY_TOKEN` in both Vercel and Render. Set `DROPZONE_ADMIN_TOKEN` in Vercel only. Do not paste either value into chat or commit it.

## Verification after deploy

- Open the homepage and confirm responsive layout.
- Submit a known Indian UID with permission to look up the profile.
- Confirm profile and supported stats come from the provider response.
- Confirm the response is stored in Neon.
- Repeat the lookup within ten minutes and confirm the database cache is used.
- Temporarily make the provider unavailable in a test environment and verify stale data is clearly labelled.
- Check Vercel logs for errors without logging API keys or full player payloads.

## Hosting note

Vercel Hobby is intended for personal, non-commercial use. If DropZone becomes a commercial service, review Vercel's current plan terms and select hosting that permits the intended use.

## Rank icon proxy

The Next.js route `/api/rank-icon/[tier]` accepts only the documented tier slugs (bronze, silver, gold, platinum, diamond, heroic, elite-heroic, master, elite-master and grandmaster). It requests `<tier-slug>.png` from the configured HTTPS image directory and forwards `RANK_ICON_API_KEY` as a server-side Bearer token. It does not guess Free Fire internal asset IDs or expose the key to the browser.

Set these optional variables in Vercel:
- `RANK_ICON_API_BASE_URL`: HTTPS base directory containing the tier PNG files.
- `RANK_ICON_API_KEY`: optional Bearer token required by that image host.

The configured provider must support that exact URL and authentication contract. If it is absent or returns an unsupported image, the frontend falls back to its built-in SVG rank badge. Do not configure a third-party provider until its image paths and key scheme are verified.
