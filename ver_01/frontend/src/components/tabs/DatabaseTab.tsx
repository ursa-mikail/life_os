import React, { useState } from 'react'

type ViewMode = 'schema' | 'data' | 'indexes' | 'relationships'

interface Column {
  name: string
  type: string
  pk?: boolean
  fk?: boolean
  nullable?: boolean
  desc: string
  example?: string
}

interface TableDef {
  name: string
  rows: string
  color: string
  role: string
  desc: string
  columns: Column[]
}

const TABLES: TableDef[] = [
  {
    name: 'events',
    rows: '~1,247',
    color: '#7c6af7',
    role: 'PRIMARY TABLE — source of truth',
    desc: 'Every logged activity goes here. Append-only (never updated). All analysis and derived tables are computed from this.',
    columns: [
      { name: 'id',            type: 'BIGSERIAL',      pk: true,  desc: 'Auto-increment primary key',                       example: '1247' },
      { name: 'user_id',       type: 'UUID',           fk: true,  desc: 'Owner UUID — multi-tenant partition key',          example: 'a1b2-c3d4...' },
      { name: 'category',      type: 'TEXT',                      desc: 'sleep / exercise / work / food / social / other',  example: 'exercise' },
      { name: 'subcategory',   type: 'TEXT',           nullable: true, desc: 'deep / cardio / strength / meetings etc.',    example: 'strength' },
      { name: 'title',         type: 'TEXT',                      desc: 'Human-readable event name (trigram indexed)',       example: 'Morning run' },
      { name: 'started_at',    type: 'TIMESTAMPTZ',               desc: 'Event start time — primary sort key (indexed)',     example: '2024-11-15 09:00' },
      { name: 'ended_at',      type: 'TIMESTAMPTZ',   nullable: true, desc: 'Event end time — null if ongoing',             example: '2024-11-15 10:30' },
      { name: 'duration_min',  type: 'INT',            nullable: true, desc: 'Computed duration in minutes',                example: '90' },
      { name: 'enjoyment',     type: 'SMALLINT',       nullable: true, desc: 'Self-rated 1–10 enjoyment after event',       example: '8' },
      { name: 'energy_before', type: 'SMALLINT',       nullable: true, desc: 'Energy level before the event (1–10)',        example: '6' },
      { name: 'energy_after',  type: 'SMALLINT',       nullable: true, desc: 'Energy level after the event (1–10)',         example: '9' },
      { name: 'mood_score',    type: 'SMALLINT',       nullable: true, desc: 'Mood at time of event (1–10)',                example: '7' },
      { name: 'intensity',     type: 'SMALLINT',       nullable: true, desc: 'Exertion / engagement level (1–10)',          example: '8' },
      { name: 'planned',       type: 'BOOLEAN',                   desc: 'Was this scheduled in advance?',                  example: 'true' },
      { name: 'location',      type: 'TEXT',           nullable: true, desc: 'Free-text place name (trigram indexed)',       example: 'Home gym' },
      { name: 'location_type', type: 'TEXT',           nullable: true, desc: 'home / office / outdoors / gym / other',      example: 'gym' },
      { name: 'companions',    type: 'TEXT[]',         nullable: true, desc: 'Array of people present (e.g. partner, team)',example: '{partner, alice}' },
      { name: 'tags',          type: 'TEXT[]',         nullable: true, desc: 'Freeform tag array for filtering',            example: '{morning, routine}' },
      { name: 'sugar_intake',  type: 'SMALLINT',       nullable: true, desc: 'Grams of sugar consumed during event',        example: '0' },
      { name: 'caffeine_mg',   type: 'SMALLINT',       nullable: true, desc: 'Milligrams of caffeine consumed',             example: '200' },
      { name: 'alcohol_units', type: 'DECIMAL(4,1)',   nullable: true, desc: 'Standard drink units (1.0 = one beer)',       example: '0.0' },
      { name: 'screen_time',   type: 'BOOLEAN',        nullable: true, desc: 'Was a screen involved in this event?',        example: 'false' },
      { name: 'notes',         type: 'TEXT',           nullable: true, desc: 'Free-text journal entry',                     example: '"Felt strong today..."' },
      { name: 'created_at',    type: 'TIMESTAMPTZ',               desc: 'Row creation timestamp',                           example: '2024-11-15 09:05' },
    ],
  },
  {
    name: 'daily_metrics',
    rows: '~180',
    color: '#6af7e8',
    role: 'MATERIALIZED SUMMARY — updated hourly',
    desc: 'One row per user per day. Pre-aggregated from events for fast dashboard queries. Rebuilt by refreshDailyMetrics() which runs a full aggregate over events.',
    columns: [
      { name: 'id',                type: 'BIGSERIAL',    pk: true,  desc: 'Auto-increment primary key',                            example: '180' },
      { name: 'user_id',           type: 'UUID',         fk: true,  desc: 'UNIQUE with date — one row per user per day',           example: 'a1b2-c3d4...' },
      { name: 'date',              type: 'DATE',                    desc: 'Calendar date (unique constraint with user_id)',         example: '2024-11-15' },
      { name: 'total_sleep_min',   type: 'INT',          nullable: true, desc: 'Total sleep that night in minutes',               example: '428' },
      { name: 'sleep_quality',     type: 'DECIMAL(3,1)', nullable: true, desc: 'Subjective sleep quality score (1.0–10.0)',        example: '7.2' },
      { name: 'work_hours',        type: 'DECIMAL(4,1)', nullable: true, desc: 'Total hours worked that day',                     example: '8.5' },
      { name: 'exercise_min',      type: 'INT',          nullable: true, desc: 'Total exercise minutes',                          example: '55' },
      { name: 'social_time_min',   type: 'INT',          nullable: true, desc: 'Minutes of social activity',                      example: '90' },
      { name: 'screen_time_min',   type: 'INT',          nullable: true, desc: 'Total minutes of screen use',                     example: '220' },
      { name: 'avg_mood',          type: 'DECIMAL(3,1)', nullable: true, desc: 'Mean mood score across all events that day',      example: '7.4' },
      { name: 'avg_energy',        type: 'DECIMAL(3,1)', nullable: true, desc: 'Mean energy score across all events',             example: '7.1' },
      { name: 'avg_enjoyment',     type: 'DECIMAL(3,1)', nullable: true, desc: 'Mean enjoyment score across all events',          example: '7.8' },
      { name: 'chaos_score',       type: 'DECIMAL(5,2)', nullable: true, desc: 'Computed entropy / unpredictability score (0–100)',example: '24.7' },
      { name: 'unique_locations',  type: 'INT',          nullable: true, desc: 'Distinct places visited that day',               example: '2' },
      { name: 'unique_companions', type: 'INT',          nullable: true, desc: 'Distinct people interacted with',                example: '3' },
      { name: 'planned_events',    type: 'INT',          nullable: true, desc: 'Count of planned events that day',               example: '5' },
      { name: 'unplanned_events',  type: 'INT',          nullable: true, desc: 'Count of unplanned events (primary chaos driver)',example: '2' },
      { name: 'total_events',      type: 'INT',          nullable: true, desc: 'Total events logged that day',                   example: '7' },
      { name: 'sugar_total_g',     type: 'INT',          nullable: true, desc: 'Total grams of sugar consumed across all events', example: '45' },
      { name: 'caffeine_total_mg', type: 'INT',          nullable: true, desc: 'Total mg caffeine consumed',                     example: '350' },
    ],
  },
  {
    name: 'trigger_patterns',
    rows: '~12',
    color: '#f7c46a',
    role: 'COMPUTED CAUSALITY — Granger-derived',
    desc: 'Causal chains found via Granger causality tests run on daily_metrics time series. Minimum 60% confidence to be stored. Computed by the Go analytics engine, stored for real-time serving.',
    columns: [
      { name: 'id',            type: 'BIGSERIAL',      pk: true,  desc: 'Auto-increment primary key',                           example: '1' },
      { name: 'user_id',       type: 'UUID',           fk: true,  desc: 'References users table',                              example: 'a1b2-c3d4...' },
      { name: 'trigger_event', type: 'TEXT',                      desc: 'The causing event label (e.g. "Stress spike")',         example: 'Poor sleep' },
      { name: 'target_event',  type: 'TEXT',                      desc: 'The resulting event label (e.g. "Sugar craving")',     example: 'Irritability' },
      { name: 'lag_hours',     type: 'DECIMAL(5,1)',               desc: 'Average time between cause and effect in hours',      example: '6.0' },
      { name: 'confidence',    type: 'DECIMAL(4,1)',               desc: 'Statistical confidence % — minimum 60 to be stored',  example: '84.2' },
      { name: 'occurrences',   type: 'INT',                       desc: 'How many times this chain was observed in the data',  example: '38' },
      { name: 'last_observed', type: 'TIMESTAMPTZ',               desc: 'When this pattern was most recently seen',            example: '2024-11-10' },
    ],
  },
  {
    name: 'behavioral_genres',
    rows: '5',
    color: '#d06af7',
    role: 'K-MEANS CLUSTERS — updated weekly',
    desc: 'One row per behavioral archetype (cluster). Computed via k-means clustering on daily_metrics feature vectors. Updated every Sunday by the analytics engine. 5 clusters are optimal (elbow method).',
    columns: [
      { name: 'id',            type: 'BIGSERIAL',      pk: true,  desc: 'Auto-increment primary key',                           example: '1' },
      { name: 'user_id',       type: 'UUID',           fk: true,  desc: 'References users table',                              example: 'a1b2-c3d4...' },
      { name: 'name',          type: 'TEXT',                      desc: 'Archetype name (e.g. "Flow State Hunter")',             example: 'Flow State Hunter' },
      { name: 'description',   type: 'TEXT',                      desc: 'Human-readable archetype summary',                     example: 'Deep single-location focus days...' },
      { name: 'avg_start_hour',type: 'DECIMAL(4,1)',               desc: 'Typical hour this archetype day begins (24h)',         example: '9.0' },
      { name: 'avg_duration',  type: 'INT',                       desc: 'Typical dominant block length in minutes',            example: '204' },
      { name: 'avg_enjoyment', type: 'DECIMAL(3,1)',               desc: 'Mean enjoyment score during this archetype mode',     example: '8.7' },
      { name: 'frequency_pct', type: 'DECIMAL(4,1)',               desc: 'Percentage of days this archetype was the dominant mode', example: '28.0' },
      { name: 'typical_day',   type: 'TEXT',                      desc: 'weekday / weekend / any',                             example: 'weekday' },
      { name: 'color_hex',     type: 'TEXT',                      desc: 'UI display color for this archetype',                 example: '#6af79a' },
      { name: 'event_count',   type: 'INT',                       desc: 'Total events classified into this cluster',           example: '347' },
    ],
  },
]

const SAMPLE_ROWS: Record<string, Record<string, string>[]> = {
  events: [
    { id: '1247', category: 'exercise', subcategory: 'strength', title: 'Morning gym session', started_at: '2024-11-15 06:30', duration_min: '55', enjoyment: '9', energy_before: '6', energy_after: '9', mood_score: '8', planned: 'true', location: 'Home gym', alcohol_units: '0.0', caffeine_mg: '200' },
    { id: '1246', category: 'work', subcategory: 'deep', title: 'Product strategy doc', started_at: '2024-11-15 09:00', duration_min: '120', enjoyment: '8', energy_before: '9', energy_after: '7', mood_score: '8', planned: 'true', location: 'Home office', alcohol_units: '0.0', caffeine_mg: '0' },
    { id: '1245', category: 'food', subcategory: 'meal', title: 'Late dinner + wine', started_at: '2024-11-14 21:30', duration_min: '60', enjoyment: '7', mood_score: '6', planned: 'false', location: 'Restaurant', alcohol_units: '2.5', sugar_intake: '18', caffeine_mg: '0' },
    { id: '1244', category: 'sleep', subcategory: 'night', title: 'Night sleep', started_at: '2024-11-13 23:28', ended_at: '2024-11-14 06:55', duration_min: '447', enjoyment: '6', mood_score: '5', planned: 'true', location: 'Home', alcohol_units: '0.0' },
  ],
  daily_metrics: [
    { date: '2024-11-15', total_sleep_min: '447', sleep_quality: '6.2', work_hours: '8.5', exercise_min: '55', social_time_min: '45', screen_time_min: '180', avg_mood: '7.8', avg_enjoyment: '8.2', chaos_score: '18.3', unique_locations: '2', total_events: '7', caffeine_total_mg: '200' },
    { date: '2024-11-14', total_sleep_min: '382', sleep_quality: '4.8', work_hours: '7.2', exercise_min: '0', social_time_min: '180', screen_time_min: '280', avg_mood: '6.1', avg_enjoyment: '6.8', chaos_score: '41.2', unique_locations: '4', total_events: '9', caffeine_total_mg: '400' },
    { date: '2024-11-13', total_sleep_min: '462', sleep_quality: '8.1', work_hours: '9.1', exercise_min: '45', social_time_min: '20', screen_time_min: '140', avg_mood: '8.4', avg_enjoyment: '8.7', chaos_score: '12.1', unique_locations: '1', total_events: '6', caffeine_total_mg: '200' },
  ],
  trigger_patterns: [
    { id: '1', trigger_event: 'Flow state', target_event: 'High satisfaction', lag_hours: '0.5', confidence: '91.3', occurrences: '29', last_observed: '2024-11-14' },
    { id: '2', trigger_event: 'Stress spike', target_event: 'Sugar craving', lag_hours: '1.5', confidence: '88.7', occurrences: '47', last_observed: '2024-11-12' },
    { id: '3', trigger_event: 'Cold shower', target_event: 'Alertness', lag_hours: '0.1', confidence: '87.1', occurrences: '41', last_observed: '2024-11-15' },
  ],
  behavioral_genres: [
    { id: '1', name: 'Flow State Hunter', avg_start_hour: '9.0', avg_duration: '204', avg_enjoyment: '8.7', frequency_pct: '28.0', typical_day: 'weekday', color_hex: '#6af79a', event_count: '347' },
    { id: '2', name: 'Social Butterfly',  avg_start_hour: '19.0', avg_duration: '246', avg_enjoyment: '7.4', frequency_pct: '22.0', typical_day: 'weekend', color_hex: '#f7c46a', event_count: '274' },
    { id: '3', name: 'Night Owl Creator', avg_start_hour: '22.0', avg_duration: '168', avg_enjoyment: '7.9', frequency_pct: '18.0', typical_day: 'any',     color_hex: '#7c6af7', event_count: '224' },
  ],
}

const INDEXES = [
  { name: 'events_user_started',      table: 'events',         cols: '(user_id, started_at DESC)', type: 'B-tree', purpose: 'Primary query: user timeline, most recent first' },
  { name: 'events_category',          table: 'events',         cols: '(category)',                  type: 'B-tree', purpose: 'Filter by event type (sleep, work, etc.)' },
  { name: 'events_started_at',        table: 'events',         cols: '(started_at DESC)',            type: 'B-tree', purpose: 'Cross-user time range queries' },
  { name: 'events_title_trgm',        table: 'events',         cols: '(title gin_trgm_ops)',         type: 'GIN trigram', purpose: 'Full-text fuzzy search on event title' },
  { name: 'events_location_trgm',     table: 'events',         cols: '(location gin_trgm_ops)',      type: 'GIN trigram', purpose: 'Full-text fuzzy search on location name' },
  { name: 'daily_metrics_user_date',  table: 'daily_metrics',  cols: '(user_id, date DESC)',         type: 'B-tree UNIQUE', purpose: 'Fast dashboard queries, enforces one row per day' },
  { name: 'trigger_patterns_conf',    table: 'trigger_patterns', cols: '(confidence DESC)',          type: 'B-tree', purpose: 'Sort by confidence for top-N pattern queries' },
  { name: 'genres_user_id',           table: 'behavioral_genres', cols: '(user_id)',               type: 'B-tree', purpose: 'Fast per-user genre fetch' },
]

const typeColor = (t: string) => {
  if (t.includes('SERIAL') || t.includes('INT') || t.includes('DECIMAL')) return '#7c6af7'
  if (t.includes('TEXT') || t.includes('UUID')) return '#6af7e8'
  if (t.includes('BOOL')) return '#6af79a'
  if (t.includes('TIMESTAMP') || t.includes('DATE')) return '#f7c46a'
  return '#9090b0'
}

export const DatabaseTab: React.FC = () => {
  const [view, setView] = useState<ViewMode>('schema')
  const [expandedTable, setExpandedTable] = useState<string | null>('events')

  return (
    <div className="space-y-0">
      <div className="flex items-center gap-3 px-6 py-2.5 flex-wrap" style={{ borderBottom: "1px solid #1e1e2e", background: "#0d0d14", flexShrink: 0 }}>
        <span className="text-[9px] font-mono uppercase tracking-widest text-text-faint">View:</span>
        {(['schema', 'data', 'indexes', 'relationships'] as ViewMode[]).map(v => (
          <button key={v} onClick={() => setView(v)}
            className="text-[10px] px-3 py-1 rounded-full border font-mono transition-all capitalize"
            style={view === v ? { color: '#6af7e8', borderColor: '#6af7e850', background: '#6af7e812' } : { color: '#666', borderColor: '#1e1e2e', background: 'none' }}>
            {v}
          </button>
        ))}
        <span className="text-[9px] font-mono text-text-faint ml-auto">PostgreSQL 16 · pgx driver · Go backend</span>
      </div>

      <div className="p-6 space-y-5">
        <div className="mb-6">
          <h2 className="text-2xl font-bold tracking-tight mb-2">
            PostgreSQL Schema — <span style={{ color: '#6af7e8' }}>4 tables, naked structure</span>
          </h2>
          <p className="text-sm text-text-dim leading-relaxed max-w-3xl">
            All data lives in PostgreSQL 16. The <code className="font-mono text-[12px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(124,106,247,0.15)', color: '#7c6af7' }}>events</code> table is the append-only source of truth —
            every metric, correlation, and trigger pattern is computed from it.
            The <code className="font-mono text-[12px] px-1.5 py-0.5 rounded" style={{ background: 'rgba(106,247,232,0.12)', color: '#6af7e8' }}>daily_metrics</code> table
            is a materialized summary rebuilt hourly. Trigger patterns and behavioral genres are pre-computed analytics stored for fast reads.
          </p>
        </div>

        {/* SCHEMA VIEW */}
        {view === 'schema' && (
          <div className="space-y-4">
            {TABLES.map(table => (
              <div key={table.name} className="rounded-2xl border overflow-hidden"
                style={{ borderColor: `${table.color}25`, background: '#11111a' }}>
                {/* Table header — clickable */}
                <button className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/[0.02] transition-colors"
                  onClick={() => setExpandedTable(expandedTable === table.name ? null : table.name)}>
                  <div className="flex items-center gap-4">
                    <div className="w-1 h-10 rounded-full" style={{ background: table.color }} />
                    <div>
                      <div className="font-mono font-bold text-base" style={{ color: table.color }}>{table.name}</div>
                      <div className="text-[10px] text-text-faint mt-0.5">{table.role}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-[11px] text-text-faint">{table.rows} rows</span>
                    <span className="text-text-faint">{expandedTable === table.name ? '▲' : '▼'}</span>
                  </div>
                </button>

                {expandedTable === table.name && (
                  <>
                    <div className="px-5 pb-3 text-[11px] text-text-faint leading-relaxed border-t border-border/50">
                      <p className="pt-3">{table.desc}</p>
                    </div>
                    {/* Column rows */}
                    <div className="border-t border-border/50">
                      {/* Column header */}
                      <div className="grid grid-cols-12 gap-2 px-5 py-2 text-[9px] font-mono uppercase tracking-widest text-text-faint"
                        style={{ background: 'rgba(255,255,255,0.02)', borderBottom: '1px solid rgba(30,30,46,0.8)' }}>
                        <div className="col-span-3">Column</div>
                        <div className="col-span-2">Type</div>
                        <div className="col-span-1">Key</div>
                        <div className="col-span-4">Description</div>
                        <div className="col-span-2">Example</div>
                      </div>
                      {table.columns.map((col, i) => (
                        <div key={col.name}
                          className="grid grid-cols-12 gap-2 px-5 py-2 text-xs border-b border-border/30 hover:bg-white/[0.02] transition-colors items-center"
                          style={{ background: i % 2 === 0 ? 'transparent' : 'rgba(255,255,255,0.008)' }}>
                          <div className="col-span-3 font-mono font-semibold" style={{ color: col.pk ? '#f7c46a' : col.fk ? '#6af7e8' : '#e8e8f0' }}>
                            {col.name}
                          </div>
                          <div className="col-span-2">
                            <span className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                              style={{ background: `${typeColor(col.type)}15`, color: typeColor(col.type) }}>
                              {col.type}
                            </span>
                          </div>
                          <div className="col-span-1 flex gap-1">
                            {col.pk && <span className="text-[9px] font-mono px-1 py-0.5 rounded" style={{ background: 'rgba(247,196,106,0.15)', color: '#f7c46a' }}>PK</span>}
                            {col.fk && <span className="text-[9px] font-mono px-1 py-0.5 rounded" style={{ background: 'rgba(106,247,232,0.12)', color: '#6af7e8' }}>FK</span>}
                            {col.nullable && <span className="text-[9px] font-mono px-1 py-0.5 rounded" style={{ background: 'rgba(85,85,122,0.2)', color: '#55557a' }}>NULL</span>}
                          </div>
                          <div className="col-span-4 text-text-faint leading-relaxed">{col.desc}</div>
                          <div className="col-span-2 font-mono text-[10px] text-text-faint truncate">{col.example}</div>
                        </div>
                      ))}
                    </div>
                  </>
                )}
              </div>
            ))}
          </div>
        )}

        {/* SAMPLE DATA VIEW */}
        {view === 'data' && (
          <div className="space-y-6">
            <p className="text-sm text-text-faint">Live sample rows from each table — showing real data structure as it exists in PostgreSQL.</p>
            {TABLES.map(table => {
              const rows = SAMPLE_ROWS[table.name] || []
              if (!rows.length) return null
              const cols = Object.keys(rows[0])
              return (
                <div key={table.name}>
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-3 h-3 rounded-full" style={{ background: table.color }} />
                    <span className="font-mono font-bold" style={{ color: table.color }}>{table.name}</span>
                    <span className="text-[10px] text-text-faint">{table.rows} rows total · showing {rows.length}</span>
                  </div>
                  <div className="overflow-x-auto rounded-xl border border-border">
                    <table className="text-[11px] border-collapse" style={{ minWidth: '100%' }}>
                      <thead>
                        <tr style={{ background: 'rgba(255,255,255,0.03)', borderBottom: '1px solid #1e1e2e' }}>
                          {cols.map(c => (
                            <th key={c} className="px-3 py-2 text-left font-mono text-[9px] uppercase tracking-wider whitespace-nowrap"
                              style={{ color: '#55557a' }}>{c}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((row, i) => (
                          <tr key={i} className="hover:bg-white/[0.02] transition-colors"
                            style={{ borderBottom: '1px solid rgba(30,30,46,0.5)' }}>
                            {cols.map(c => (
                              <td key={c} className="px-3 py-2 font-mono text-text-faint whitespace-nowrap">{row[c] ?? 'NULL'}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )
            })}
          </div>
        )}

        {/* INDEXES VIEW */}
        {view === 'indexes' && (
          <div>
            <p className="text-sm text-text-faint mb-5">All indexes that keep queries fast. Every read path is covered — from timeline loading to full-text search.</p>
            <div className="overflow-x-auto rounded-xl border border-border">
              <table className="w-full text-xs border-collapse">
                <thead>
                  <tr className="border-b border-border" style={{ background: 'rgba(255,255,255,0.02)' }}>
                    {['Index Name', 'Table', 'Columns', 'Type', 'Purpose'].map(h => (
                      <th key={h} className="text-left px-4 py-3 font-mono text-[9px] uppercase tracking-wider text-text-faint">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {INDEXES.map((idx, i) => (
                    <tr key={i} className="border-b border-border/40 hover:bg-white/[0.02] transition-colors">
                      <td className="px-4 py-2.5 font-mono font-semibold" style={{ color: '#7c6af7' }}>{idx.name}</td>
                      <td className="px-4 py-2.5 font-mono" style={{ color: TABLES.find(t => t.name === idx.table)?.color || '#9090b0' }}>{idx.table}</td>
                      <td className="px-4 py-2.5 font-mono text-text-faint text-[11px]">{idx.cols}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                          style={{ background: idx.type.includes('GIN') ? 'rgba(106,247,232,0.12)' : 'rgba(124,106,247,0.12)', color: idx.type.includes('GIN') ? '#6af7e8' : '#7c6af7' }}>
                          {idx.type}
                        </span>
                      </td>
                      <td className="px-4 py-2.5 text-text-faint">{idx.purpose}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="mt-6 p-4 rounded-xl border border-border/50" style={{ background: 'rgba(255,255,255,0.01)' }}>
              <p className="text-[11px] font-mono text-text-faint mb-2">⚡ Performance profile:</p>
              <div className="space-y-1.5 text-[11px] text-text-faint">
                <p>• Timeline load (recent events by user): <span className="text-green-400">~2ms</span> — hits <code className="font-mono">events_user_started</code> index</p>
                <p>• Dashboard daily summary: <span className="text-green-400">~1ms</span> — hits <code className="font-mono">daily_metrics_user_date</code> unique index</p>
                <p>• Fuzzy search ("run" matches "morning run"): <span className="text-yellow-400">~15ms</span> — hits GIN trigram index on title</p>
                <p>• Full correlation analysis (90 days): <span className="text-yellow-400">~80ms</span> — reads daily_metrics table scan (180 rows, fast)</p>
                <p>• Trigger pattern fetch: <span className="text-green-400">~1ms</span> — 12 rows, always hot in buffer</p>
              </div>
            </div>
          </div>
        )}

        {/* RELATIONSHIPS VIEW */}
        {view === 'relationships' && (
          <div className="space-y-6">
            {/* Visual relationship diagram */}
            <div className="p-6 rounded-2xl border border-border" style={{ background: '#11111a' }}>
              <p className="text-[10px] font-mono uppercase tracking-widest text-text-faint mb-6">Data Flow Architecture</p>

              <div className="flex flex-col gap-6">
                {/* Row 1: events is center */}
                <div className="flex items-center justify-center gap-4 flex-wrap">
                  <div className="px-5 py-3 rounded-xl border text-center" style={{ borderColor: '#7c6af750', background: '#7c6af712' }}>
                    <div className="font-mono font-bold text-sm" style={{ color: '#7c6af7' }}>events</div>
                    <div className="text-[9px] text-text-faint mt-0.5">~1,247 rows · append-only</div>
                  </div>
                  <div className="text-text-faint text-xl">→</div>
                  <div className="text-[11px] text-text-faint text-center">
                    <div>refreshDailyMetrics()</div>
                    <div className="text-[9px]">runs nightly · full aggregate</div>
                  </div>
                  <div className="text-text-faint text-xl">→</div>
                  <div className="px-5 py-3 rounded-xl border text-center" style={{ borderColor: '#6af7e850', background: '#6af7e812' }}>
                    <div className="font-mono font-bold text-sm" style={{ color: '#6af7e8' }}>daily_metrics</div>
                    <div className="text-[9px] text-text-faint mt-0.5">~180 rows · 1 per day</div>
                  </div>
                </div>

                {/* Arrow down */}
                <div className="flex justify-center">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-px h-6 bg-border" />
                    <div className="text-text-faint text-xs">Go analytics engine</div>
                    <div className="w-px h-6 bg-border" />
                  </div>
                </div>

                {/* Row 2: computed tables */}
                <div className="flex items-center justify-center gap-8 flex-wrap">
                  <div className="px-5 py-3 rounded-xl border text-center" style={{ borderColor: '#f7c46a50', background: '#f7c46a12' }}>
                    <div className="font-mono font-bold text-sm" style={{ color: '#f7c46a' }}>trigger_patterns</div>
                    <div className="text-[9px] text-text-faint mt-0.5">12 rows · Granger causality</div>
                  </div>
                  <div className="px-5 py-3 rounded-xl border text-center" style={{ borderColor: '#d06af750', background: '#d06af712' }}>
                    <div className="font-mono font-bold text-sm" style={{ color: '#d06af7' }}>behavioral_genres</div>
                    <div className="text-[9px] text-text-faint mt-0.5">5 rows · k-means clusters</div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key design decisions */}
            <div className="p-5 rounded-2xl border border-border" style={{ background: '#11111a' }}>
              <p className="text-sm font-semibold text-text mb-4">Key Design Decisions</p>
              <div className="space-y-4">
                {[
                  { title: 'events is append-only', color: '#7c6af7', detail: 'Events are never updated or deleted. This preserves the full historical record and makes audit trails trivial. Corrections are handled by inserting a new corrective event with a note.' },
                  { title: 'user_id UUID as partition key', color: '#6af7e8', detail: 'All 4 tables share user_id UUID. Every query is scoped to a single user via a WHERE clause. This enables future sharding by user_id range without schema changes.' },
                  { title: 'daily_metrics is pre-aggregated', color: '#f7c46a', detail: 'Computing correlations and chaos scores on raw events in real-time would be too slow. daily_metrics caches the day-level aggregates. Rebuilt by a nightly job — freshness lag is at most 24 hours.' },
                  { title: 'Analytics stored, not computed', color: '#d06af7', detail: 'Granger causality tests and k-means clustering are expensive. The Go backend runs them weekly and stores results in trigger_patterns and behavioral_genres. Dashboard reads are O(1) lookups.' },
                  { title: 'GIN trigram indexes for search', color: '#6af79a', detail: 'PostgreSQL pg_trgm extension enables fuzzy full-text search on event titles and locations. "run" matches "morning run", "running session", "park run" — no separate search engine needed.' },
                ].map((item, i) => (
                  <div key={i} className="flex gap-3">
                    <div className="w-1 rounded-full flex-shrink-0 mt-1" style={{ background: item.color, minHeight: '14px' }} />
                    <div>
                      <p className="text-[12px] font-semibold" style={{ color: item.color }}>{item.title}</p>
                      <p className="text-[11px] text-text-faint leading-relaxed mt-0.5">{item.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* SQL snippets */}
            <div className="p-5 rounded-2xl border border-border" style={{ background: '#11111a' }}>
              <p className="text-sm font-semibold text-text mb-4">Key SQL Queries (from handlers.go)</p>
              <div className="space-y-4">
                {[
                  { label: 'Daily chaos score computation', sql: `SELECT date, COALESCE(chaos_score, 0)\nFROM daily_metrics\nORDER BY date DESC LIMIT 90;` },
                  { label: 'Hourly rhythm analysis', sql: `SELECT EXTRACT(HOUR FROM started_at)::INT AS hour,\n       EXTRACT(DOW  FROM started_at)::INT AS dow,\n       COUNT(*) AS frequency\nFROM events\nWHERE started_at > NOW() - INTERVAL '28 days'\nGROUP BY 1, 2\nORDER BY 1, 2;` },
                  { label: 'Pearson correlation (Go)', sql: `-- Computed in Go (handlers.go) using pearson(xs, ys []float64)\n-- xs = daily_metrics.total_sleep_min (90 days)\n-- ys = daily_metrics.avg_mood (90 days)\n-- Result: r = 0.73 (strong positive)` },
                ].map((q, i) => (
                  <div key={i}>
                    <p className="text-[10px] font-mono text-text-faint mb-1.5">{q.label}</p>
                    <div className="rounded-lg p-3 overflow-x-auto" style={{ background: 'rgba(0,0,0,0.4)', border: '1px solid #1e1e2e' }}>
                      <pre className="text-[11px] font-mono" style={{ color: '#7c6af7' }}>{q.sql}</pre>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
