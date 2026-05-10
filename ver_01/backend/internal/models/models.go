package models

import "time"

type Event struct {
	ID           int64      `json:"id"`
	Category     string     `json:"category"`
	Subcategory  string     `json:"subcategory,omitempty"`
	Title        string     `json:"title"`
	StartedAt    time.Time  `json:"started_at"`
	EndedAt      *time.Time `json:"ended_at,omitempty"`
	DurationMin  int        `json:"duration_min"`
	Enjoyment    int        `json:"enjoyment"`
	MoodScore    int        `json:"mood_score"`
	Location     string     `json:"location,omitempty"`
	Planned      bool       `json:"planned"`
	Tags         []string   `json:"tags,omitempty"`
}

type SearchResult struct {
	Events []Event `json:"events"`
	Total  int     `json:"total"`
	Query  string  `json:"query"`
}

type Suggestion struct {
	Text  string `json:"text"`
	Type  string `json:"type"`
	Count int    `json:"count"`
}

type RhythmPoint struct {
	Hour      int     `json:"hour"`
	DayOfWeek int     `json:"day_of_week"`
	Value     float64 `json:"value"`
	Count     int     `json:"count"`
}

type RhythmResponse struct {
	Points        []RhythmPoint `json:"points"`
	DominantCycle float64       `json:"dominant_cycle_hours"`
	Metric        string        `json:"metric"`
	Aggregation   string        `json:"aggregation"`
}

type ChaosPoint struct {
	Date      string  `json:"date"`
	Score     float64 `json:"score"`
	IsAnomaly bool    `json:"is_anomaly"`
}

type ChaosResponse struct {
	Points     []ChaosPoint `json:"points"`
	AvgScore   float64      `json:"avg_score"`
	Trend      string       `json:"trend"`
	TodayScore float64      `json:"today_score"`
}

type TrendPoint struct {
	Date       string  `json:"date"`
	Value      float64 `json:"value"`
	Smoothed   float64 `json:"smoothed"`
	ConfLow    float64 `json:"conf_low,omitempty"`
	ConfHigh   float64 `json:"conf_high,omitempty"`
	Forecasted bool    `json:"forecasted,omitempty"`
}

type TrendResponse struct {
	Points    []TrendPoint `json:"points"`
	Slope     float64      `json:"slope"`
	Direction string       `json:"direction"`
	Metric    string       `json:"metric"`
}

type Correlation struct {
	MetricX     string  `json:"metric_x"`
	MetricY     string  `json:"metric_y"`
	Coefficient float64 `json:"coefficient"`
	PValue      float64 `json:"p_value"`
	Samples     int     `json:"samples"`
	Strength    string  `json:"strength"`
	Direction   string  `json:"direction"`
}

type ScatterPoint struct {
	X     float64 `json:"x"`
	Y     float64 `json:"y"`
	Label string  `json:"label,omitempty"`
}

type TriggerPattern struct {
	TriggerEvent string  `json:"trigger_event"`
	TargetEvent  string  `json:"target_event"`
	LagHours     float64 `json:"lag_hours"`
	Confidence   float64 `json:"confidence"`
	Occurrences  int     `json:"occurrences"`
}

type Genre struct {
	ID           int64   `json:"id"`
	Name         string  `json:"name"`
	Description  string  `json:"description"`
	AvgStartHour float64 `json:"avg_start_hour"`
	AvgDuration  int     `json:"avg_duration"`
	AvgEnjoyment float64 `json:"avg_enjoyment"`
	FrequencyPct float64 `json:"frequency_pct"`
	TypicalDay   string  `json:"typical_day"`
	ColorHex     string  `json:"color_hex"`
}
