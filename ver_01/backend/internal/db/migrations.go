package db

import (
	"log"
)

const schema = `
CREATE EXTENSION IF NOT EXISTS pg_trgm;

CREATE TABLE IF NOT EXISTS events (
	id            BIGSERIAL PRIMARY KEY,
	user_id       UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
	category      TEXT NOT NULL,
	subcategory   TEXT DEFAULT '',
	title         TEXT NOT NULL,
	description   TEXT DEFAULT '',
	started_at    TIMESTAMPTZ NOT NULL,
	ended_at      TIMESTAMPTZ,
	duration_min  INT,
	enjoyment     SMALLINT CHECK (enjoyment BETWEEN 1 AND 10),
	energy_before SMALLINT CHECK (energy_before BETWEEN 1 AND 10),
	energy_after  SMALLINT CHECK (energy_after BETWEEN 1 AND 10),
	intensity     SMALLINT CHECK (intensity BETWEEN 1 AND 10),
	mood_score    SMALLINT CHECK (mood_score BETWEEN 1 AND 10),
	planned       BOOLEAN NOT NULL DEFAULT TRUE,
	location      TEXT DEFAULT '',
	location_type TEXT DEFAULT 'other',
	companions    TEXT[] DEFAULT '{}',
	tags          TEXT[] DEFAULT '{}',
	sugar_intake  SMALLINT DEFAULT 0,
	caffeine_mg   SMALLINT DEFAULT 0,
	alcohol_units DECIMAL(4,1) DEFAULT 0,
	screen_time   BOOLEAN DEFAULT FALSE,
	notes         TEXT DEFAULT '',
	created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS events_user_started ON events(user_id, started_at DESC);
CREATE INDEX IF NOT EXISTS events_category ON events(category);
CREATE INDEX IF NOT EXISTS events_started_at ON events(started_at DESC);
CREATE INDEX IF NOT EXISTS events_title_trgm ON events USING gin(title gin_trgm_ops);
CREATE INDEX IF NOT EXISTS events_location_trgm ON events USING gin(location gin_trgm_ops);

CREATE TABLE IF NOT EXISTS daily_metrics (
	id                BIGSERIAL PRIMARY KEY,
	user_id           UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
	date              DATE NOT NULL,
	total_sleep_min   INT DEFAULT 0,
	sleep_quality     DECIMAL(3,1) DEFAULT 0,
	work_hours        DECIMAL(4,1) DEFAULT 0,
	exercise_min      INT DEFAULT 0,
	social_time_min   INT DEFAULT 0,
	screen_time_min   INT DEFAULT 0,
	avg_mood          DECIMAL(3,1) DEFAULT 0,
	avg_energy        DECIMAL(3,1) DEFAULT 0,
	avg_enjoyment     DECIMAL(3,1) DEFAULT 0,
	chaos_score       DECIMAL(5,2) DEFAULT 0,
	unique_locations  INT DEFAULT 0,
	unique_companions INT DEFAULT 0,
	planned_events    INT DEFAULT 0,
	unplanned_events  INT DEFAULT 0,
	total_events      INT DEFAULT 0,
	sugar_total_g     INT DEFAULT 0,
	caffeine_total_mg INT DEFAULT 0,
	UNIQUE (user_id, date)
);

CREATE INDEX IF NOT EXISTS daily_metrics_user_date ON daily_metrics(user_id, date DESC);

CREATE TABLE IF NOT EXISTS trigger_patterns (
	id            BIGSERIAL PRIMARY KEY,
	user_id       UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
	trigger_event TEXT NOT NULL,
	target_event  TEXT NOT NULL,
	lag_hours     DECIMAL(5,1) DEFAULT 0,
	confidence    DECIMAL(4,1) DEFAULT 0,
	occurrences   INT DEFAULT 0,
	last_observed TIMESTAMPTZ DEFAULT NOW(),
	UNIQUE (user_id, trigger_event, target_event)
);

CREATE TABLE IF NOT EXISTS behavioral_genres (
	id            BIGSERIAL PRIMARY KEY,
	user_id       UUID NOT NULL DEFAULT '00000000-0000-0000-0000-000000000001',
	name          TEXT NOT NULL,
	description   TEXT DEFAULT '',
	avg_start_hour DECIMAL(4,1) DEFAULT 0,
	avg_duration  INT DEFAULT 0,
	avg_enjoyment DECIMAL(3,1) DEFAULT 0,
	frequency_pct DECIMAL(4,1) DEFAULT 0,
	typical_day   TEXT DEFAULT 'any',
	color_hex     TEXT DEFAULT '#6366f1',
	event_count   INT DEFAULT 0
);
`

func RunMigrations(pool *DB) error {
	_, err := pool.Exec(schema)
	if err != nil {
		return err
	}
	log.Println("✅ Migrations complete")
	return nil
}
