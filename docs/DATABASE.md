# Neon PostgreSQL database

DropZone uses Neon PostgreSQL for current player records and prospective historical snapshots.

## Neon plan assumptions

Neon's Free plan is currently documented as including 1 GB storage per project, 100 CU-hours per project/month, 5 GB public network transfer per project/month and scale-to-zero after five minutes of inactivity. Limits and terms can change; check https://neon.com/docs/introduction/plans before deployment.

Use the pooled connection string for application traffic. Use the direct connection string for migrations.

## Data model

### players
One current row per region + UID. Stores the latest validated identity and JSONB provider payloads.

### player_snapshots
Append-only observations collected by DropZone. This supports progression charts from the first successful collection onward. It cannot reconstruct history before DropZone started tracking a player.

### provider_events
Operational provider request outcomes, with no secrets and no unnecessary personal data.

## Migration

Apply `database/migrations/0001_initial.sql` using a direct Neon connection. Keep future schema changes in numbered migration files; do not edit an already-applied migration.

## Retention and storage

- Store only fields needed for the product.
- Keep raw payload retention limited and review provider terms first.
- Avoid storing every unchanged response; write snapshots only when meaningful fields change or at a deliberate sampling interval.
- Add pagination to all historical endpoints.
- Avoid `SELECT *`; return only required columns.
- Track database storage and egress before increasing snapshot frequency.

## Data integrity

- UID is TEXT, never BIGINT in application code, to avoid numeric precision and formatting problems.
- Missing provider values remain NULL.
- A zero is stored only when the source explicitly returns zero.
- Store provider name and fetched timestamp with each observation.
- Use region + UID as the identity key.
