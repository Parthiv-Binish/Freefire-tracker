# Neon setup for DropZone

## Why a dedicated project

DropZone should have an isolated Neon project. Existing databases should not be reused blindly because that risks mixing unrelated schemas and data.

The connected Neon account currently has existing projects with populated public schemas. They were inspected read-only and intentionally left unchanged. The current Neon organization is managed through the Vercel Marketplace integration, so direct project creation through the Neon management API is restricted.

## Create the DropZone database

Use the installed Neon integration in Vercel or create a separate project from the Neon Console in an organization you control.

Recommended settings:
- Project name: `dropzone`
- Region: `aws-ap-southeast-1` (Singapore; a practical nearby region for India)
- PostgreSQL: 17 or newer
- Compute: minimum 0.25 CU; keep the free-plan maximum low for the beta
- Idle suspend: 300 seconds
- Database: `neondb`

Neon's current Free plan documentation lists 1 GB Postgres storage per project, 100 CU-hours/project/month, 5 GB public network transfer/project/month, and automatic scale-to-zero after five minutes. Check the current plan page before relying on these limits: https://neon.com/docs/introduction/plans.md

## Get connection strings

From the Neon project dashboard, copy:
- **Pooled connection string** into `DATABASE_URL` for Next.js application queries.
- **Direct connection string** only for running schema migrations.

Do not paste connection strings into GitHub, chat messages or source code. Keep them in `.env.local` locally and Vercel Environment Variables for deployment.

## Apply the schema

Open Neon SQL Editor and run the contents of:

`database/migrations/0001_initial.sql`

For future schema changes, create a new numbered migration. Do not edit a migration after it has been applied to a shared database.

## Local environment

Copy `.env.example` to `.env.local`, then fill in `DATABASE_URL` and the selected provider configuration.

## Verify

Run the following in Neon SQL Editor after applying the migration:

```sql
SELECT table_name
FROM information_schema.tables
WHERE table_schema = 'public'
ORDER BY table_name;
```

Expected initial tables:
- `players`
- `player_snapshots`
- `provider_events`

## Notes

- The application uses Neon only from server-side route handlers.
- Do not expose the database connection string through `NEXT_PUBLIC_*`.
- Use the pooled connection for runtime queries and direct connection for migrations.
- Neon Free compute can suspend after inactivity; the first request after suspension may be slower.
