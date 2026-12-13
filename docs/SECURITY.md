# Security, privacy and publisher disclaimer

## Secrets

- Keep `DATABASE_URL`, provider API keys and signing secrets in local ignored environment files and deployment secret settings.
- Never put secrets in `NEXT_PUBLIC_*` variables.
- Never return provider response headers or credentials to the browser.
- Rotate a key immediately if it is committed or exposed.
- Use least-privilege database credentials where practical.

## API protection

- Validate UIDs and region codes.
- Public lookup, history, leaderboard and asset routes have per-IP request limits. The current in-process limiter is best-effort only: serverless instances do not share counters. Add a shared limiter (for example, a database-backed counter or managed edge rate limit) before treating this as production-grade abuse protection.
- The Render FastAPI gateway requires `Authorization: Bearer <DROPZONE_GATEWAY_TOKEN>` for player requests. Set the same random 32+ byte secret in Vercel and Render. Interactive API docs and the OpenAPI schema are disabled.
- Provider health and quota diagnostics require `Authorization: Bearer <DROPZONE_ADMIN_TOKEN>` and are rate limited. Set a long random `DROPZONE_ADMIN_TOKEN` in Vercel; never expose it in a `NEXT_PUBLIC_*` variable or browser code.
- Use provider-side quota alerts and an edge/WAF rate limit as a second layer; application limits alone cannot prevent distributed abuse.
- Set request timeouts and response-size limits.
- Deduplicate concurrent refreshes for the same player.
- Do not automatically retry permanent errors.
- Do not log full upstream payloads by default.
- Do not accept arbitrary upstream URLs from user input.

## Database

- All database access happens on the server.
- Use parameterized SQL through the Neon driver.
- Apply schema migrations from version-controlled SQL.
- Paginate history and leaderboard queries.
- Do not expose raw provider payloads publicly unless their terms permit it.

## Privacy and data requests

- Minimize retained player information.
- Publish a privacy notice explaining provider data, storage and freshness.
- Provide a contact route for correction/removal requests.
- Avoid collecting account passwords, access tokens, device identifiers or unnecessary personal information.
- Define retention and deletion behavior before public launch.

## Game publisher and IP notice

DropZone is an independent fan-made project and is not affiliated with, endorsed by, sponsored by or connected to Garena or Free Fire. All trademarks, game assets and intellectual property belong to their respective owners.

Use original branding and UI assets. Do not imply official status. Do not reverse engineer private endpoints, intercept game traffic, bypass access controls or request player credentials. Before public/commercial operation, review the current publisher terms and obtain the permissions needed for data and asset use.

## Operational disclaimer

Third-party providers can change, restrict or discontinue their APIs. DropZone does not guarantee the accuracy, availability or completeness of upstream data. Display source and last-updated timestamps and communicate outages honestly.
