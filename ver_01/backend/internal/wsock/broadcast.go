package wsock

import (
	"database/sql"
	"time"
)

// StartBroadcaster starts the live update loop.
func StartBroadcaster(hub *Hub, db *sql.DB) {
	ticker := time.NewTicker(5 * time.Second)
	defer ticker.Stop()

	for range ticker.C {
		var category, title, location string
		var chaosScore float64
		var todayEvents int
		var startedAt time.Time
		var enjoyment int

		db.QueryRow(`
			SELECT category, title, COALESCE(location,''), started_at, COALESCE(enjoyment,5)
			FROM events ORDER BY created_at DESC LIMIT 1`,
		).Scan(&category, &title, &location, &startedAt, &enjoyment)

		db.QueryRow(`
			SELECT COALESCE(chaos_score, 0) FROM daily_metrics
			WHERE date = CURRENT_DATE LIMIT 1`,
		).Scan(&chaosScore)

		db.QueryRow(`
			SELECT COUNT(*) FROM events WHERE started_at::DATE = CURRENT_DATE`,
		).Scan(&todayEvents)

		hub.Broadcast(map[string]interface{}{
			"type": "live_update",
			"payload": map[string]interface{}{
				"latest_event": map[string]interface{}{
					"category":   category,
					"title":      title,
					"location":   location,
					"started_at": startedAt,
					"enjoyment":  enjoyment,
				},
				"chaos_score":  chaosScore,
				"today_events": todayEvents,
				"timestamp":    time.Now(),
			},
		})
	}
}
