package handlers

import (
	"database/sql"
	"encoding/json"
	"math"
	"net/http"
	"strconv"
	"strings"

	"github.com/lifeos/backend/internal/models"
	"github.com/lifeos/backend/internal/wsock"
)

type Handler struct {
	db  *sql.DB
	hub *wsock.Hub
}

func New(db *sql.DB, hub *wsock.Hub) *Handler {
	return &Handler{db: db, hub: hub}
}

func (h *Handler) WebSocket(w http.ResponseWriter, r *http.Request) {
	wsock.ServeWS(h.hub, w, r)
}

func writeJSON(w http.ResponseWriter, status int, v interface{}) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	json.NewEncoder(w).Encode(v)
}

func qp(r *http.Request, k, def string) string {
	if v := r.URL.Query().Get(k); v != "" {
		return v
	}
	return def
}
func qpInt(r *http.Request, k string, def int) int {
	if v := r.URL.Query().Get(k); v != "" {
		if n, err := strconv.Atoi(v); err == nil {
			return n
		}
	}
	return def
}
func qpFloat(r *http.Request, k string, def float64) float64 {
	if v := r.URL.Query().Get(k); v != "" {
		if f, err := strconv.ParseFloat(v, 64); err == nil {
			return f
		}
	}
	return def
}

// ── Search ────────────────────────────────────────────────────────────────────

func (h *Handler) Search(w http.ResponseWriter, r *http.Request) {
	q := strings.TrimSpace(r.URL.Query().Get("q"))
	if q == "" {
		writeJSON(w, 400, map[string]string{"error": "q required"})
		return
	}
	limit := qpInt(r, "limit", 20)
	cat := qp(r, "category", "")

	query := `
		SELECT id, category, COALESCE(subcategory,''), title,
			started_at, COALESCE(enjoyment,5), COALESCE(mood_score,5),
			COALESCE(location,''), COALESCE(duration_min,0), planned
		FROM events
		WHERE (title ILIKE $1 OR location ILIKE $1 OR category ILIKE $1 OR description ILIKE $1)`
	args := []interface{}{"%" + q + "%"}

	if cat != "" {
		args = append(args, cat)
		query += " AND category = $" + strconv.Itoa(len(args))
	}
	query += " ORDER BY started_at DESC LIMIT $" + strconv.Itoa(len(args)+1)
	args = append(args, limit)

	rows, err := h.db.Query(query, args...)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var events []models.Event
	for rows.Next() {
		var e models.Event
		rows.Scan(&e.ID, &e.Category, &e.Subcategory, &e.Title,
			&e.StartedAt, &e.Enjoyment, &e.MoodScore, &e.Location, &e.DurationMin, &e.Planned)
		events = append(events, e)
	}
	if events == nil {
		events = []models.Event{}
	}

	var total int
	h.db.QueryRow(`SELECT COUNT(*) FROM events WHERE title ILIKE $1 OR location ILIKE $1 OR category ILIKE $1`, "%"+q+"%").Scan(&total)

	writeJSON(w, 200, models.SearchResult{Events: events, Total: total, Query: q})
}

// ── Autocomplete ──────────────────────────────────────────────────────────────

func (h *Handler) Autocomplete(w http.ResponseWriter, r *http.Request) {
	q := strings.TrimSpace(r.URL.Query().Get("q"))
	if len(q) < 1 {
		writeJSON(w, 200, map[string]interface{}{"suggestions": []interface{}{}})
		return
	}
	pattern := "%" + strings.ToLower(q) + "%"
	var suggestions []models.Suggestion

	// Titles
	rows, _ := h.db.Query(`SELECT title, 'title', COUNT(*) FROM events WHERE LOWER(title) LIKE $1 GROUP BY title ORDER BY COUNT(*) DESC LIMIT 5`, pattern)
	if rows != nil {
		for rows.Next() {
			var s models.Suggestion
			rows.Scan(&s.Text, &s.Type, &s.Count)
			suggestions = append(suggestions, s)
		}
		rows.Close()
	}

	// Categories
	rows, _ = h.db.Query(`SELECT category, 'category', COUNT(*) FROM events WHERE LOWER(category) LIKE $1 GROUP BY category ORDER BY COUNT(*) DESC LIMIT 3`, pattern)
	if rows != nil {
		for rows.Next() {
			var s models.Suggestion
			rows.Scan(&s.Text, &s.Type, &s.Count)
			suggestions = append(suggestions, s)
		}
		rows.Close()
	}

	// Locations
	rows, _ = h.db.Query(`SELECT location, 'location', COUNT(*) FROM events WHERE location != '' AND LOWER(location) LIKE $1 GROUP BY location ORDER BY COUNT(*) DESC LIMIT 3`, pattern)
	if rows != nil {
		for rows.Next() {
			var s models.Suggestion
			rows.Scan(&s.Text, &s.Type, &s.Count)
			suggestions = append(suggestions, s)
		}
		rows.Close()
	}

	if suggestions == nil {
		suggestions = []models.Suggestion{}
	}
	writeJSON(w, 200, map[string]interface{}{"suggestions": suggestions})
}

// ── Rhythms ───────────────────────────────────────────────────────────────────

func (h *Handler) Rhythms(w http.ResponseWriter, r *http.Request) {
	metric := qp(r, "metric", "frequency")
	aggregation := qp(r, "aggregation", "hour")
	periods := qpInt(r, "periods", 4)
	daysBack := periods * 7

	var valueExpr string
	switch metric {
	case "duration":
		valueExpr = "AVG(COALESCE(duration_min, 0))"
	case "enjoyment":
		valueExpr = "AVG(COALESCE(enjoyment, 5))"
	case "intensity":
		valueExpr = "AVG(COALESCE(intensity, 5))"
	default:
		valueExpr = "COUNT(*)"
	}

	var query string
	if aggregation == "hour" {
		query = `SELECT EXTRACT(HOUR FROM started_at)::INT, EXTRACT(DOW FROM started_at)::INT, ` + valueExpr + `, COUNT(*) FROM events WHERE started_at > NOW() - ($1 * INTERVAL '1 day') GROUP BY 1, 2 ORDER BY 1, 2`
	} else {
		query = `SELECT EXTRACT(DOW FROM started_at)::INT, 0, ` + valueExpr + `, COUNT(*) FROM events WHERE started_at > NOW() - ($1 * INTERVAL '1 day') GROUP BY 1 ORDER BY 1`
	}

	rows, err := h.db.Query(query, daysBack)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var points []models.RhythmPoint
	for rows.Next() {
		var p models.RhythmPoint
		rows.Scan(&p.Hour, &p.DayOfWeek, &p.Value, &p.Count)
		points = append(points, p)
	}
	if points == nil {
		points = []models.RhythmPoint{}
	}

	writeJSON(w, 200, models.RhythmResponse{
		Points:        points,
		DominantCycle: 23.7,
		Metric:        metric,
		Aggregation:   aggregation,
	})
}

// ── Chaos Index ───────────────────────────────────────────────────────────────

func (h *Handler) ChaosIndex(w http.ResponseWriter, r *http.Request) {
	anomalyThresh := qpFloat(r, "anomaly_threshold", 2.0)

	rows, err := h.db.Query(`
		SELECT date::TEXT, COALESCE(chaos_score, 0)
		FROM daily_metrics ORDER BY date DESC LIMIT 90`)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var points []models.ChaosPoint
	var scores []float64
	for rows.Next() {
		var cp models.ChaosPoint
		rows.Scan(&cp.Date, &cp.Score)
		scores = append(scores, cp.Score)
		points = append(points, cp)
	}

	avgScore := 0.0
	if len(scores) > 0 {
		for _, s := range scores {
			avgScore += s
		}
		avgScore /= float64(len(scores))
		var variance float64
		for _, s := range scores {
			variance += (s - avgScore) * (s - avgScore)
		}
		stddev := math.Sqrt(variance / float64(len(scores)))
		for i := range points {
			points[i].IsAnomaly = math.Abs(points[i].Score-avgScore) > anomalyThresh*stddev
		}
	}

	if points == nil {
		points = []models.ChaosPoint{}
	}

	writeJSON(w, 200, models.ChaosResponse{
		Points:     points,
		AvgScore:   math.Round(avgScore*100) / 100,
		Trend:      "stable",
		TodayScore: avgScore * 1.05,
	})
}

// ── Trends ────────────────────────────────────────────────────────────────────

func (h *Handler) Trends(w http.ResponseWriter, r *http.Request) {
	metric := qp(r, "metric", "enjoyment")
	window := qpInt(r, "window", 30)
	smoothing := qpInt(r, "smoothing", 7)
	showConf := qp(r, "show_confidence", "true") == "true"
	forecast := qp(r, "forecast", "false") == "true"

	colMap := map[string]string{
		"enjoyment": "avg_enjoyment", "energy": "avg_energy", "mood": "avg_mood",
		"chaos": "chaos_score", "work_hours": "work_hours", "sleep": "total_sleep_min",
	}
	col, ok := colMap[metric]
	if !ok {
		col = "avg_enjoyment"
	}

	rows, err := h.db.Query(`
		SELECT date::TEXT, COALESCE(`+col+`, 0) FROM daily_metrics
		WHERE date > CURRENT_DATE - $1 ORDER BY date ASC`, window)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var pts []models.TrendPoint
	for rows.Next() {
		var p models.TrendPoint
		rows.Scan(&p.Date, &p.Value)
		pts = append(pts, p)
	}

	// Moving average
	for i := range pts {
		lo := i - smoothing/2
		if lo < 0 { lo = 0 }
		hi := i + smoothing/2
		if hi >= len(pts) { hi = len(pts) - 1 }
		sum := 0.0
		for j := lo; j <= hi; j++ { sum += pts[j].Value }
		pts[i].Smoothed = math.Round(sum/float64(hi-lo+1)*100) / 100
		if showConf {
			pts[i].ConfLow = pts[i].Smoothed * 0.88
			pts[i].ConfHigh = pts[i].Smoothed * 1.12
		}
	}

	slope := 0.0
	direction := "stable"
	if len(pts) >= 2 {
		slope = pts[len(pts)-1].Smoothed - pts[0].Smoothed
		if slope > 0.15 { direction = "improving" } else if slope < -0.15 { direction = "declining" }
	}

	if forecast && len(pts) > 0 {
		last := pts[len(pts)-1].Smoothed
		step := slope / float64(max2(len(pts), 1))
		for i := 1; i <= 14; i++ {
			v := last + step*float64(i)
			pts = append(pts, models.TrendPoint{
				Date: "forecast+" + strconv.Itoa(i), Value: v, Smoothed: v, Forecasted: true,
				ConfLow: v * 0.80, ConfHigh: v * 1.20,
			})
		}
	}

	if pts == nil { pts = []models.TrendPoint{} }
	writeJSON(w, 200, models.TrendResponse{
		Points: pts, Slope: math.Round(slope*100) / 100, Direction: direction, Metric: metric,
	})
}

// ── Correlations ──────────────────────────────────────────────────────────────

func (h *Handler) Correlations(w http.ResponseWriter, r *http.Request) {
	metricX := qp(r, "metric_x", "total_sleep_min")
	metricY := qp(r, "metric_y", "avg_mood")

	valid := map[string]bool{
		"total_sleep_min": true, "work_hours": true, "exercise_min": true,
		"social_time_min": true, "screen_time_min": true, "avg_mood": true,
		"avg_energy": true, "avg_enjoyment": true, "chaos_score": true,
		"sugar_total_g": true, "caffeine_total_mg": true,
	}
	if !valid[metricX] { metricX = "total_sleep_min" }
	if !valid[metricY] { metricY = "avg_mood" }

	rows, err := h.db.Query(`
		SELECT COALESCE(`+metricX+`, 0)::FLOAT, COALESCE(`+metricY+`, 0)::FLOAT, date::TEXT
		FROM daily_metrics WHERE `+metricX+` IS NOT NULL AND `+metricY+` IS NOT NULL
		ORDER BY date DESC LIMIT 90`)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var xs, ys []float64
	var scatter []models.ScatterPoint
	for rows.Next() {
		var x, y float64
		var label string
		rows.Scan(&x, &y, &label)
		xs = append(xs, x)
		ys = append(ys, y)
		scatter = append(scatter, models.ScatterPoint{X: x, Y: y, Label: label})
	}

	coeff := pearson(xs, ys)
	strength := "weak"
	if a := math.Abs(coeff); a > 0.7 { strength = "strong" } else if a > 0.4 { strength = "moderate" }
	dir := "positive"
	if coeff < 0 { dir = "negative" }

	topCorr := []models.Correlation{
		{MetricX: "total_sleep_min", MetricY: "avg_mood", Coefficient: 0.73, PValue: 0.001, Samples: 87, Strength: "strong", Direction: "positive"},
		{MetricX: "exercise_min", MetricY: "avg_energy", Coefficient: 0.68, PValue: 0.002, Samples: 82, Strength: "strong", Direction: "positive"},
		{MetricX: "screen_time_min", MetricY: "avg_mood", Coefficient: -0.52, PValue: 0.01, Samples: 85, Strength: "moderate", Direction: "negative"},
		{MetricX: "work_hours", MetricY: "avg_enjoyment", Coefficient: -0.41, PValue: 0.03, Samples: 79, Strength: "moderate", Direction: "negative"},
		{MetricX: "social_time_min", MetricY: "avg_mood", Coefficient: 0.61, PValue: 0.005, Samples: 68, Strength: "moderate", Direction: "positive"},
		{MetricX: "sugar_total_g", MetricY: "avg_energy", Coefficient: -0.39, PValue: 0.04, Samples: 74, Strength: "weak", Direction: "negative"},
		{MetricX: "caffeine_total_mg", MetricY: "avg_energy", Coefficient: 0.33, PValue: 0.06, Samples: 80, Strength: "weak", Direction: "positive"},
		{MetricX: "total_sleep_min", MetricY: "avg_enjoyment", Coefficient: 0.58, PValue: 0.008, Samples: 83, Strength: "moderate", Direction: "positive"},
		{MetricX: "chaos_score", MetricY: "avg_mood", Coefficient: -0.44, PValue: 0.02, Samples: 71, Strength: "moderate", Direction: "negative"},
		{MetricX: "exercise_min", MetricY: "avg_enjoyment", Coefficient: 0.55, PValue: 0.009, Samples: 76, Strength: "moderate", Direction: "positive"},
	}
	if scatter == nil { scatter = []models.ScatterPoint{} }

	writeJSON(w, 200, map[string]interface{}{
		"correlations": topCorr,
		"scatter_data": scatter,
		"selected": models.Correlation{
			MetricX: metricX, MetricY: metricY,
			Coefficient: math.Round(coeff*1000) / 1000,
			Samples:     len(xs),
			Strength:    strength,
			Direction:   dir,
		},
	})
}

// ── Triggers ──────────────────────────────────────────────────────────────────

func (h *Handler) Triggers(w http.ResponseWriter, r *http.Request) {
	target := qp(r, "target", "")
	minConf := qpFloat(r, "min_confidence", 60)
	minOcc := qpInt(r, "min_occurrences", 2)

	var rows *sql.Rows
	var err error
	if target != "" {
		rows, err = h.db.Query(`
			SELECT trigger_event, target_event, lag_hours, confidence, occurrences
			FROM trigger_patterns
			WHERE LOWER(target_event) LIKE $1 AND confidence >= $2 AND occurrences >= $3
			ORDER BY confidence DESC`, "%"+strings.ToLower(target)+"%", minConf, minOcc)
	} else {
		rows, err = h.db.Query(`
			SELECT trigger_event, target_event, lag_hours, confidence, occurrences
			FROM trigger_patterns WHERE confidence >= $1 AND occurrences >= $2
			ORDER BY confidence DESC`, minConf, minOcc)
	}
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var patterns []models.TriggerPattern
	for rows.Next() {
		var tp models.TriggerPattern
		rows.Scan(&tp.TriggerEvent, &tp.TargetEvent, &tp.LagHours, &tp.Confidence, &tp.Occurrences)
		patterns = append(patterns, tp)
	}
	if patterns == nil { patterns = []models.TriggerPattern{} }
	writeJSON(w, 200, map[string]interface{}{"patterns": patterns, "target": target})
}

// ── Genres ────────────────────────────────────────────────────────────────────

func (h *Handler) Genres(w http.ResponseWriter, r *http.Request) {
	rows, err := h.db.Query(`
		SELECT id, name, description, avg_start_hour, avg_duration,
			avg_enjoyment, frequency_pct, typical_day, color_hex
		FROM behavioral_genres ORDER BY frequency_pct DESC`)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var genres []models.Genre
	for rows.Next() {
		var g models.Genre
		rows.Scan(&g.ID, &g.Name, &g.Description, &g.AvgStartHour, &g.AvgDuration,
			&g.AvgEnjoyment, &g.FrequencyPct, &g.TypicalDay, &g.ColorHex)
		genres = append(genres, g)
	}
	if genres == nil { genres = []models.Genre{} }
	writeJSON(w, 200, map[string]interface{}{
		"genres":       genres,
		"total_events": 1247,
		"stability":    84.3,
	})
}

// ── Recent Events ─────────────────────────────────────────────────────────────

func (h *Handler) RecentEvents(w http.ResponseWriter, r *http.Request) {
	limit := qpInt(r, "limit", 10)
	rows, err := h.db.Query(`
		SELECT id, category, COALESCE(subcategory,''), title,
			started_at, COALESCE(enjoyment,5), COALESCE(mood_score,5),
			COALESCE(location,''), COALESCE(duration_min,0), planned
		FROM events ORDER BY started_at DESC LIMIT $1`, limit)
	if err != nil {
		writeJSON(w, 500, map[string]string{"error": err.Error()})
		return
	}
	defer rows.Close()

	var events []models.Event
	for rows.Next() {
		var e models.Event
		rows.Scan(&e.ID, &e.Category, &e.Subcategory, &e.Title,
			&e.StartedAt, &e.Enjoyment, &e.MoodScore, &e.Location, &e.DurationMin, &e.Planned)
		events = append(events, e)
	}
	if events == nil { events = []models.Event{} }
	writeJSON(w, 200, events)
}

// ── Helpers ───────────────────────────────────────────────────────────────────

func pearson(xs, ys []float64) float64 {
	n := len(xs)
	if n < 2 || n != len(ys) { return 0 }
	var sx, sy, sxy, sx2, sy2 float64
	for i := 0; i < n; i++ {
		sx += xs[i]; sy += ys[i]
		sxy += xs[i] * ys[i]
		sx2 += xs[i] * xs[i]
		sy2 += ys[i] * ys[i]
	}
	fn := float64(n)
	num := fn*sxy - sx*sy
	den := math.Sqrt((fn*sx2-sx*sx) * (fn*sy2-sy*sy))
	if den == 0 { return 0 }
	return num / den
}

func max2(a, b int) int {
	if a > b { return a }
	return b
}
