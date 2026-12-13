-- DropZone initial schema
-- Apply with a DIRECT (unpooled) Neon connection.
-- Keep future schema changes in new numbered migration files.

CREATE TABLE IF NOT EXISTS players (
    region TEXT NOT NULL,
    uid TEXT NOT NULL,
    nickname TEXT,
    level INTEGER,
    guild_id TEXT,
    provider TEXT NOT NULL,
    profile_payload JSONB NOT NULL,
    stats_payload JSONB,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (region, uid)
);

CREATE TABLE IF NOT EXISTS player_snapshots (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    region TEXT NOT NULL,
    uid TEXT NOT NULL,
    provider TEXT NOT NULL,
    season_id TEXT,
    profile_payload JSONB NOT NULL,
    stats_payload JSONB,
    captured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT fk_player_snapshot
        FOREIGN KEY (region, uid)
        REFERENCES players (region, uid)
        ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_players_nickname
    ON players (LOWER(nickname));

CREATE INDEX IF NOT EXISTS idx_players_fetched_at
    ON players (fetched_at DESC);

CREATE INDEX IF NOT EXISTS idx_snapshots_player_time
    ON player_snapshots (region, uid, captured_at DESC);

CREATE TABLE IF NOT EXISTS provider_events (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    provider TEXT NOT NULL,
    endpoint TEXT NOT NULL,
    region TEXT,
    outcome TEXT NOT NULL,
    http_status INTEGER,
    duration_ms INTEGER,
    quota_remaining INTEGER,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_provider_events_created
    ON provider_events (created_at DESC);
