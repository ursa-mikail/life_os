export type TabId = 'rhythms' | 'chaos' | 'trends' | 'correlations' | 'triggers' | 'genres' | 'database' | 'markets'

export interface Event {
  id: number
  category: string
  subcategory?: string
  title: string
  started_at: string
  ended_at?: string
  duration_min: number
  enjoyment: number
  mood_score: number
  location?: string
  planned: boolean
  tags?: string[]
}

export interface SearchResult {
  events: Event[]
  total: number
  query: string
}

export interface LivePayload {
  latest_event: {
    category: string
    title: string
    location: string
    started_at: string
    enjoyment: number
  }
  chaos_score: number
  today_events: number
  timestamp: string
}

export interface LiveUpdate {
  type: 'live_update'
  payload: LivePayload
}

export interface RhythmPoint {
  hour: number
  day_of_week: number
  value: number
  count: number
}

export interface ChaosPoint {
  date: string
  score: number
  is_anomaly: boolean
}

export interface TrendPoint {
  date: string
  value: number
  smoothed: number
  conf_low?: number
  conf_high?: number
  forecasted?: boolean
}

export interface Correlation {
  metric_x: string
  metric_y: string
  coefficient: number
  p_value: number
  samples: number
  strength: string
  direction: string
}

export interface TriggerPattern {
  trigger_event: string
  target_event: string
  lag_hours: number
  confidence: number
  occurrences: number
}

export interface Genre {
  id: number
  name: string
  description: string
  avg_start_hour: number
  avg_duration: number
  avg_enjoyment: number
  frequency_pct: number
  typical_day: string
  color_hex: string
}
