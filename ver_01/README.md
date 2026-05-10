# 🌊 LifeOS — Behavioral Intelligence Platform

> Track every moment of your life. Discover the patterns that make you tick.

LifeOS is a full-stack behavioral analytics dashboard built with **Go**, **PostgreSQL**, and **React/TypeScript**. It ingests life events (sleep, work, exercise, food, social, creative, etc.) and surfaces rich statistical insights through 6 specialized analytical perspectives.

![LifeOS Screenshot](https://placehold.co/1200x600/060609/7c6af7?text=LifeOS+Dashboard)

---

## ✨ Features

### 6 Analytical Perspectives

| Tab | What It Does |
|-----|-------------|
| 🌊 **Rhythms** | Hourly/daily activity heatmaps · Dominant cycle detection via FFT · Day×Hour grid |
| 🎲 **Chaos Index** | Shannon/Rényi/Tsallis entropy scoring · Anomaly detection · Daily chaos trending |
| 📈 **Trends** | Moving average smoothing · Confidence intervals · 14-day forecasting |
| 🔗 **Correlations** | Pearson scatter plots · Top-10 auto-ranked correlations · Lag analysis |
| ⚡ **Triggers** | Causal chain discovery · Temporal precedence · SVG network visualization |
| 🧬 **Genres** | K-means behavioral archetypes · Radar charts · Cluster stability scoring |

### Technical Highlights

- **Real-time search** with autocomplete — queries live Postgres via trigram indexes
- **WebSocket live feed** — pushes updates every 5 seconds from the backend
- **180 days of seeded data** — ~1,200 realistic events generated on first run
- **Pure-Go WebSocket** — hand-rolled RFC 6455 implementation, zero dependencies
- **~40 interactive controls** across all tabs (sliders, toggles, dropdowns, checkboxes)
- **Dark glassmorphism UI** with custom Tailwind theme, JetBrains Mono, DM Sans

---

## 🚀 Quick Start

### Requirements
- [Docker](https://docker.com) + Docker Compose v2
- Ports **3000**, **8080**, **5432** free

### One command
```bash
./up.sh
```

Then open **http://localhost:3000** 🎉

### Stop
```bash
./down.sh
```

### Full reset (deletes all data)
```bash
./clean.sh
```

---

## 🏗️ Architecture

```
lifeos/
├── backend/                    # Go 1.22 server
│   ├── cmd/server/main.go      # Entry point, HTTP mux, CORS
│   ├── internal/
│   │   ├── db/
│   │   │   ├── db.go           # sql.DB pool wrapper
│   │   │   ├── migrations.go   # Schema (events, daily_metrics, triggers, genres)
│   │   │   └── seed.go         # 180 days of realistic life events
│   │   ├── handlers/
│   │   │   └── handlers.go     # REST API: search, autocomplete, 6 tab endpoints
│   │   ├── models/
│   │   │   └── models.go       # Shared Go structs / JSON shapes
│   │   └── wsock/
│   │       ├── hub.go          # Pure-Go WebSocket (RFC 6455, no gorilla)
│   │       └── broadcast.go    # Live update broadcaster (5s tick)
│   ├── Dockerfile
│   ├── go.mod                  # github.com/lib/pq only
│   └── go.sum
│
├── frontend/                   # React 18 + TypeScript + Vite
│   ├── src/
│   │   ├── App.tsx             # 4-column layout: nav | controls | feed | extended
│   │   ├── components/
│   │   │   ├── tabs/           # 6 tab components (Rhythms, Chaos, Trends, …)
│   │   │   └── ui/             # Controls, SearchBar, SearchResults, LiveFeed
│   │   ├── hooks/
│   │   │   └── useWebSocket.ts # Auto-reconnecting WS hook
│   │   ├── lib/
│   │   │   └── api.ts          # Typed fetch client for all endpoints
│   │   └── types/index.ts      # Shared TypeScript interfaces
│   ├── nginx.conf              # Prod nginx: SPA + API/WS proxy
│   └── Dockerfile              # Multi-stage: node build → nginx serve
│
├── docker-compose.yml          # postgres + backend + frontend
├── up.sh                       # Start everything with health checks
├── down.sh                     # Stop containers (preserve data)
├── clean.sh                    # Full wipe including volumes
└── dev.sh                      # Local dev: Docker postgres + go run + vite
```

---

## 🗄️ Database Schema

### `events` — Core life events table
```sql
id            BIGSERIAL PRIMARY KEY
category      TEXT          -- sleep, work, exercise, food, social, creative, leisure, wellness, errands
subcategory   TEXT          -- e.g. cardio, deep_work, restaurant, meditation
title         TEXT          -- "Morning run", "Debugging session", "Dinner @ Zuni Café"
started_at    TIMESTAMPTZ
ended_at      TIMESTAMPTZ
duration_min  INT           -- computed from start/end
enjoyment     SMALLINT      -- 1–10 scale
energy_before SMALLINT      -- 1–10
energy_after  SMALLINT      -- 1–10
intensity     SMALLINT      -- 1–10
mood_score    SMALLINT      -- 1–10
planned       BOOLEAN       -- spontaneous vs. scheduled
location      TEXT          -- "Golden Gate Park", "Equinox SoMa"
location_type TEXT          -- home|office|gym|outdoors|restaurant|transit|other
companions    TEXT[]        -- ["alice", "bob"] — who you were with
tags          TEXT[]        -- ["flow", "productive", "tired"]
sugar_intake  SMALLINT      -- grams (approx)
caffeine_mg   SMALLINT
alcohol_units DECIMAL(4,1)
screen_time   BOOLEAN
```

### `daily_metrics` — Pre-aggregated per-day stats
Fast dashboard queries without scanning all events.

| Column | Description |
|--------|-------------|
| `total_sleep_min` | Total sleep that day |
| `work_hours` | Hours in work events |
| `exercise_min` | Minutes exercising |
| `social_time_min` | Minutes in social events |
| `avg_mood` / `avg_energy` / `avg_enjoyment` | Daily averages |
| `chaos_score` | Entropy-based unpredictability score (0–100) |
| `unique_locations` | Number of distinct places visited |
| `planned_events` / `unplanned_events` | Planned vs spontaneous count |

### `trigger_patterns` — Learned causal chains
```sql
trigger_event   TEXT   -- "poor_sleep", "alcohol", "stress"
target_event    TEXT   -- "sugar_craving", "low_energy", "bad_mood"
lag_hours       DECIMAL -- avg time between trigger and outcome
confidence      DECIMAL -- statistical confidence 0–100%
occurrences     INT    -- how many times observed
```

### `behavioral_genres` — K-means archetypes
```sql
name            TEXT   -- "The Night Owl", "The Flow State Hunter"
description     TEXT   -- natural language description
avg_start_hour  DECIMAL -- peak activation time
avg_duration    INT    -- typical session length (minutes)
avg_enjoyment   DECIMAL -- average enjoyment when in this mode
frequency_pct   DECIMAL -- % of days this archetype appears
typical_day     TEXT   -- weekday | weekend | any
color_hex       TEXT   -- UI display color
```

---

## 🔌 API Reference

| Endpoint | Params | Description |
|----------|--------|-------------|
| `GET /api/search` | `q`, `category`, `limit` | Full-text ILIKE search across events |
| `GET /api/autocomplete` | `q` | Fast prefix match: titles, categories, locations |
| `GET /api/rhythms` | `metric`, `aggregation`, `periods`, `sensitivity` | Hourly/daily activity patterns |
| `GET /api/chaos` | `anomaly_threshold`, `normalize_by_volume` | Entropy score history |
| `GET /api/trends` | `metric`, `window`, `smoothing`, `forecast` | Metric trends with optional 14-day forecast |
| `GET /api/correlations` | `metric_x`, `metric_y`, `lag_hours` | Pearson correlation + scatter data |
| `GET /api/triggers` | `target`, `min_confidence`, `min_occurrences` | Causal trigger patterns |
| `GET /api/genres` | `k`, `similarity`, `features` | Behavioral archetype clusters |
| `GET /api/events/recent` | `limit` | Latest N events |
| `WS /ws` | — | Live updates (chaos score, latest event, today's count) |

---

## 🛠️ Local Development (without Docker)

```bash
# 1. Start just Postgres
docker compose up -d postgres

# 2. Backend
cd backend
DATABASE_URL="postgres://lifeos:lifeos@localhost:5432/lifeos?sslmode=disable" \
  go run ./cmd/server

# 3. Frontend (new terminal)
cd frontend
cp .env.example .env
# Uncomment VITE_API_URL=http://localhost:8080 in .env
npm install
npm run dev
# → http://localhost:5173

# Or use the convenience script:
./dev.sh
```

---

## 🎨 Design System

| Token | Value | Usage |
|-------|-------|-------|
| `void` | `#060609` | Page background |
| `surface` | `#0d0d14` | Card backgrounds |
| `panel` | `#12121c` | Elevated panels |
| `border` | `#1e1e2e` | Dividers |
| `accent` | `#7c6af7` | Primary brand / interactive |
| `accent-hot` | `#f76a6a` | Alerts, danger, chaos |
| `accent-cyan` | `#6af7e8` | Data, correlations |
| `accent-amber` | `#f7c46a` | Warnings, triggers |
| `accent-green` | `#6af79a` | Success, positive trends |
| Font | DM Serif Display + DM Sans + JetBrains Mono | Headers + Body + Code |

---

## 📦 Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Go 1.22, `database/sql`, `lib/pq`, pure-Go WebSocket (RFC 6455) |
| Database | PostgreSQL 16 with trigram indexes, array columns, generated columns |
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v3 |
| Charts | Recharts (Area, Bar, Scatter, Radar, Composed) |
| Animation | CSS keyframes + Tailwind animations |
| State | React useState/useCallback (no external state library) |
| Infra | Docker, Docker Compose v2, Nginx (prod) |

---

## 🧩 Extending LifeOS

### Add a new event category
1. Add seed data in `backend/internal/db/seed.go` → `templates` slice
2. Add the icon/color in `frontend/src/components/ui/SearchResults.tsx`

### Add a new metric to track
1. Add column to `events` table in `migrations.go`
2. Update `daily_metrics` aggregation in `seed.go`
3. Add to metric dropdowns in the relevant tab component

### Add a new tab
1. Create `frontend/src/components/tabs/MyTab.tsx`
2. Add to `TABS` array and `TAB_COMPONENTS` in `App.tsx`
3. Add a new API handler in `backend/internal/handlers/handlers.go`

---

## License

MIT — use freely, modify boldly.
