package db

import (
	"fmt"
	"log"
	"math"
	"math/rand"
	"strings"
	"time"
)

func SeedIfEmpty(pool *DB) error {
	var count int
	pool.QueryRow(`SELECT COUNT(*) FROM events`).Scan(&count)
	if count > 50 {
		log.Printf("📦 %d events already exist, skipping seed", count)
		return nil
	}
	log.Println("🌱 Seeding rich life data...")
	rng := rand.New(rand.NewSource(42))
	if err := insertEvents(pool, rng); err != nil {
		return fmt.Errorf("seed events: %w", err)
	}
	if err := refreshDailyMetrics(pool); err != nil {
		return fmt.Errorf("seed metrics: %w", err)
	}
	if err := insertTriggers(pool); err != nil {
		return fmt.Errorf("seed triggers: %w", err)
	}
	if err := insertGenres(pool); err != nil {
		return fmt.Errorf("seed genres: %w", err)
	}
	log.Println("✅ Seed complete")
	return nil
}

type tpl struct {
	cat, sub    string
	titles      []string
	locs        []string
	locType     string
	companions  []string
	tags        []string
	minD, maxD  int
	minE, maxE  int
	minI, maxI  int
	sugar       [2]int
	caf         [2]int
	alc         float64
	screen      bool
}

var templates = []tpl{
	{
		cat: "sleep", sub: "deep",
		titles:  []string{"Night sleep", "Weekend sleep-in", "Recovery rest", "Hotel sleep", "Power nap"},
		locs:    []string{"Home bedroom", "Hotel — Austin", "Partner's place"},
		locType: "home", companions: []string{"", "partner"},
		tags: []string{"recovery", "rest"}, minD: 25, maxD: 510, minE: 4, maxE: 10, minI: 1, maxI: 2,
	},
	{
		cat: "exercise", sub: "cardio",
		titles:  []string{"Morning run", "Interval sprints", "Cycling commute", "HIIT class", "Evening jog", "Strava segment attempt"},
		locs:    []string{"Golden Gate Park", "Embarcadero", "24 Hour Fitness", "Crissy Field", "Bay Trail"},
		locType: "outdoors", companions: []string{"", "", "alex", "alex,jordan"},
		tags: []string{"fitness", "cardio", "endorphins"}, minD: 20, maxD: 90, minE: 5, maxE: 10, minI: 6, maxI: 10,
		caf: [2]int{0, 200},
	},
	{
		cat: "exercise", sub: "strength",
		titles:  []string{"Gym — leg day", "Upper body push", "Full body circuit", "Olympic lifting", "Kettlebell flow", "Gym: back & bis"},
		locs:    []string{"Equinox SoMa", "Home gym", "CrossFit The City", "24hr Fitness"},
		locType: "gym", companions: []string{"", "morgan", "morgan,sam"},
		tags: []string{"strength", "gains"}, minD: 45, maxD: 90, minE: 4, maxE: 9, minI: 7, maxI: 10,
	},
	{
		cat: "work", sub: "deep_work",
		titles:  []string{"Deep coding session", "Architecture design", "Writing tech spec", "Code review", "Debugging session", "Infrastructure sprint", "Data pipeline build"},
		locs:    []string{"Home office", "Dropbox HQ", "Blue Bottle Hayes", "Salesforce Tower 32F", "WeWork SoMa"},
		locType: "office", companions: []string{"", "", "team"},
		tags: []string{"focus", "flow", "productive"}, minD: 60, maxD: 240, minE: 3, maxE: 9, minI: 5, maxI: 9,
		caf: [2]int{100, 400}, screen: true,
	},
	{
		cat: "work", sub: "meetings",
		titles:  []string{"1:1 with Maya", "Sprint planning", "All-hands Q2", "Client demo — Acme", "Design crit", "Post-mortem: incident", "Hiring loop", "OKR review"},
		locs:    []string{"Zoom", "Conf Room A", "Salesforce Tower", "Google Meet", "Client office downtown"},
		locType: "office", companions: []string{"manager", "team", "manager,team", "client,manager"},
		tags: []string{"sync", "collaboration"}, minD: 30, maxD: 120, minE: 2, maxE: 8, minI: 2, maxI: 7,
		screen: true,
	},
	{
		cat: "food", sub: "cooking",
		titles:  []string{"Meal prep Sunday", "Cooking dinner", "Breakfast ritual", "Batch cooking", "Trying: Thai curry", "Sourdough bake"},
		locs:    []string{"Home kitchen"},
		locType: "home", companions: []string{"", "partner"},
		tags: []string{"healthy", "mindful"}, minD: 20, maxD: 90, minE: 5, maxE: 10, minI: 3, maxI: 6,
		sugar: [2]int{10, 60},
	},
	{
		cat: "food", sub: "restaurant",
		titles:  []string{"Lunch @ Tartine", "Dinner @ Zuni Café", "Sushi omakase — Kusakabe", "Dim sum Outer Sunset", "Tacos @ La Taqueria", "Ramen @ Mensho", "Bar Crenn anniversary dinner"},
		locs:    []string{"Mission District", "Hayes Valley", "Japantown", "Outer Sunset", "Noe Valley"},
		locType: "restaurant", companions: []string{"partner", "alex,morgan", "family", "friends"},
		tags: []string{"social", "indulgent", "treat"}, minD: 45, maxD: 150, minE: 6, maxE: 10, minI: 2, maxI: 5,
		sugar: [2]int{20, 120}, alc: 4.0,
	},
	{
		cat: "social", sub: "friends",
		titles:  []string{"Drinks @ Toronado", "Game night — Alex's", "Rooftop hang SoMa", "Beach bonfire Pacifica", "Movie: Dune 3", "Hiking Marin Headlands", "Dolores Park Sunday", "Comedy show"},
		locs:    []string{"Lower Haight", "Noe Valley", "Dolores Park", "Pacifica Beach", "Marin Headlands", "Roxie Theater"},
		locType: "other", companions: []string{"alex", "alex,morgan", "morgan,sam,riley", "friends"},
		tags: []string{"social", "fun", "connection"}, minD: 60, maxD: 300, minE: 6, maxE: 10, minI: 2, maxI: 6,
		alc: 6.0,
	},
	{
		cat: "creative", sub: "music",
		titles:  []string{"Guitar practice", "Recording session", "Songwriting — new EP", "Jam session w/ band", "Piano exploration", "Beat making session"},
		locs:    []string{"Home studio", "Practice space Mission", "Tiny Telephone"},
		locType: "home", companions: []string{"", "band"},
		tags: []string{"creative", "flow", "joy"}, minD: 30, maxD: 180, minE: 6, maxE: 10, minI: 3, maxI: 7,
	},
	{
		cat: "creative", sub: "writing",
		titles:  []string{"Morning pages", "Blog post draft", "Personal journal", "Newsletter writing", "Essay: consciousness", "Short story draft"},
		locs:    []string{"Home office", "Ritual Coffee", "Tartine Manufactory", "Library"},
		locType: "other", companions: []string{""},
		tags: []string{"creative", "reflective"}, minD: 15, maxD: 90, minE: 4, maxE: 9, minI: 3, maxI: 7,
		caf: [2]int{100, 300}, screen: true,
	},
	{
		cat: "leisure", sub: "reading",
		titles:  []string{"Reading: Piranesi", "Tech articles deep dive", "Philosophy binge", "Audible on commute", "Book club: Babel", "Reading: SICP"},
		locs:    []string{"Home couch", "Dolores Park", "SF Public Library", "Commute"},
		locType: "home", companions: []string{""},
		tags: []string{"learning", "relaxing"}, minD: 20, maxD: 120, minE: 6, maxE: 10, minI: 1, maxI: 4,
	},
	{
		cat: "leisure", sub: "gaming",
		titles:  []string{"Gaming: BG3", "Chess.com blitz games", "Co-op: Elden Ring", "Retro: Hades run", "VR: Half-Life Alyx"},
		locs:    []string{"Home living room"},
		locType: "home", companions: []string{"", "online friends", "alex"},
		tags: []string{"leisure", "fun", "screen"}, minD: 30, maxD: 180, minE: 5, maxE: 9, minI: 2, maxI: 6,
		screen: true,
	},
	{
		cat: "errands", sub: "admin",
		titles:  []string{"Grocery run — Rainbow", "Doctor checkup UCSF", "DMV transfer", "Post office", "Car service — Jiffy", "Dentist cleaning"},
		locs:    []string{"Rainbow Grocery", "UCSF Mission Bay", "DMV SF", "Post Office 16th St", "Jiffy Lube Potrero"},
		locType: "other", companions: []string{""},
		tags: []string{"necessary", "adulting"}, minD: 20, maxD: 120, minE: 1, maxE: 5, minI: 2, maxI: 6,
	},
	{
		cat: "wellness", sub: "meditation",
		titles:  []string{"Morning meditation", "Breathwork session", "Yoga flow", "Body scan", "Guided visualization", "Wim Hof breathing"},
		locs:    []string{"Home", "Yoga Tree SF", "Beach"},
		locType: "home", companions: []string{""},
		tags: []string{"mindful", "wellness", "calm"}, minD: 10, maxD: 60, minE: 6, maxE: 10, minI: 1, maxI: 3,
	},
}

func insertEvents(pool *DB, rng *rand.Rand) error {
	now := time.Now()
	for daysBack := 180; daysBack >= 0; daysBack-- {
		dayStart := now.AddDate(0, 0, -daysBack)
		dayStart = time.Date(dayStart.Year(), dayStart.Month(), dayStart.Day(), 0, 0, 0, 0, time.UTC)
		isWeekend := dayStart.Weekday() == time.Saturday || dayStart.Weekday() == time.Sunday

		numEvents := 4 + rng.Intn(6)
		if isWeekend {
			numEvents = 3 + rng.Intn(5)
		}

		currentTime := dayStart.Add(time.Duration(5+rng.Intn(3)) * time.Hour)

		for i := 0; i < numEvents && currentTime.Day() == dayStart.Day(); i++ {
			t := templates[rng.Intn(len(templates))]
			if isWeekend && t.cat == "work" && rng.Float32() > 0.15 {
				t = templates[rng.Intn(len(templates))]
			}

			dur := time.Duration(t.minD+rng.Intn(max1(t.maxD-t.minD)))*time.Minute
			startedAt := currentTime.Add(time.Duration(rng.Intn(20)) * time.Minute)
			endedAt := startedAt.Add(dur)

			enj := t.minE + rng.Intn(max1(t.maxE-t.minE+1))
			inten := t.minI + rng.Intn(max1(t.maxI-t.minI+1))
			eBefore := 3 + rng.Intn(7)
			eAfter := clamp(eBefore+rng.Intn(4)-2, 1, 10)
			mood := 3 + rng.Intn(7)

			planned := rng.Float32() > 0.22
			companions := ""
			if len(t.companions) > 0 {
				companions = t.companions[rng.Intn(len(t.companions))]
			}
			loc := ""
			if len(t.locs) > 0 {
				loc = t.locs[rng.Intn(len(t.locs))]
			}
			title := t.titles[rng.Intn(len(t.titles))]

			sugar := 0
			if t.sugar[1] > 0 {
				sugar = t.sugar[0] + rng.Intn(max1(t.sugar[1]-t.sugar[0]))
			}
			caf := 0
			if t.caf[1] > 0 {
				caf = t.caf[0] + rng.Intn(max1(t.caf[1]-t.caf[0]))
			}
			alc := 0.0
			if t.alc > 0 && rng.Float32() > 0.55 {
				alc = math.Round(rng.Float64()*t.alc*10) / 10
			}

			durMin := int(dur.Minutes())
			companionArr := "{}"
			if companions != "" {
				parts := strings.Split(companions, ",")
				companionArr = `{"` + strings.Join(parts, `","`) + `"}`
			}
			tagArr := `{"` + strings.Join(t.tags, `","`) + `"}`

			_, err := pool.Exec(`
				INSERT INTO events (
					category, subcategory, title, started_at, ended_at, duration_min,
					enjoyment, energy_before, energy_after, intensity, mood_score,
					planned, location, location_type, companions, tags,
					sugar_intake, caffeine_mg, alcohol_units, screen_time
				) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20)`,
				t.cat, t.sub, title, startedAt, endedAt, durMin,
				enj, eBefore, eAfter, inten, mood,
				planned, loc, t.locType, companionArr, tagArr,
				sugar, caf, alc, t.screen,
			)
			if err != nil {
				return fmt.Errorf("insert event: %w", err)
			}
			currentTime = endedAt
		}
	}
	return nil
}

func refreshDailyMetrics(pool *DB) error {
	_, err := pool.Exec(`
		INSERT INTO daily_metrics (
			date, total_sleep_min, sleep_quality, work_hours, exercise_min,
			social_time_min, screen_time_min, avg_mood, avg_energy, avg_enjoyment,
			chaos_score, unique_locations, planned_events, unplanned_events, total_events,
			sugar_total_g, caffeine_total_mg
		)
		SELECT
			started_at::DATE,
			COALESCE(SUM(CASE WHEN category='sleep' THEN duration_min END), 0),
			COALESCE(AVG(CASE WHEN category='sleep' THEN enjoyment END), 0),
			COALESCE(SUM(CASE WHEN category='work' THEN duration_min END)::DECIMAL/60, 0),
			COALESCE(SUM(CASE WHEN category='exercise' THEN duration_min END), 0),
			COALESCE(SUM(CASE WHEN category='social' THEN duration_min END), 0),
			COALESCE(SUM(CASE WHEN screen_time THEN duration_min END), 0),
			ROUND(AVG(mood_score)::DECIMAL, 1),
			ROUND(AVG(energy_after)::DECIMAL, 1),
			ROUND(AVG(enjoyment)::DECIMAL, 1),
			ROUND((
				(COUNT(DISTINCT location)::DECIMAL / GREATEST(COUNT(*), 1)) * 30 +
				(COUNT(*) FILTER (WHERE NOT planned)::DECIMAL / GREATEST(COUNT(*), 1)) * 40 +
				COALESCE(STDDEV(mood_score)::DECIMAL, 0) * 5
			), 2),
			COUNT(DISTINCT location),
			COUNT(*) FILTER (WHERE planned),
			COUNT(*) FILTER (WHERE NOT planned),
			COUNT(*),
			COALESCE(SUM(sugar_intake), 0),
			COALESCE(SUM(caffeine_mg), 0)
		FROM events
		GROUP BY started_at::DATE
		ON CONFLICT (user_id, date) DO NOTHING`)
	return err
}

func insertTriggers(pool *DB) error {
	data := []struct{ trigger, target string; lag, conf float64; occ int }{
		{"poor_sleep", "low_energy", 4.5, 84.2, 47},
		{"poor_sleep", "sugar_craving", 8.0, 71.5, 38},
		{"alcohol", "poor_sleep", 5.0, 76.3, 29},
		{"alcohol", "low_energy", 16.0, 68.9, 27},
		{"missed_meal", "irritability", 2.5, 79.1, 33},
		{"no_exercise", "bad_mood", 24.0, 62.4, 41},
		{"stress", "sugar_craving", 1.5, 88.7, 52},
		{"stress", "social_withdrawal", 3.0, 65.2, 31},
		{"caffeine_spike", "poor_sleep", 10.0, 73.8, 24},
		{"flow_state", "high_satisfaction", 0.5, 91.3, 44},
		{"social_time", "elevated_mood", 2.0, 83.1, 39},
		{"poor_sleep", "irritability", 6.0, 77.9, 35},
	}
	for _, d := range data {
		pool.Exec(`
			INSERT INTO trigger_patterns (trigger_event, target_event, lag_hours, confidence, occurrences)
			VALUES ($1,$2,$3,$4,$5) ON CONFLICT (user_id, trigger_event, target_event) DO NOTHING`,
			d.trigger, d.target, d.lag, d.conf, d.occ)
	}
	return nil
}

func insertGenres(pool *DB) error {
	data := []struct{ name, desc, day, color string; hour float64; dur int; enj, freq float64 }{
		{"The Night Owl", "Late-night creative bursts — music, writing, deep coding after 10pm when the world finally shuts up", "any", "#7c3aed", 22.5, 95, 8.1, 18.3},
		{"The Flow State Hunter", "Long uninterrupted deep work blocks. Headphones on, Slack closed, nothing exists but the problem", "weekday", "#0891b2", 9.5, 160, 8.7, 24.1},
		{"The Social Butterfly", "Spontaneous plans, dining out, group activities — feeds on crowd energy and novel experiences", "weekend", "#d97706", 18.0, 140, 8.9, 21.5},
		{"The Athlete", "Structured intense morning exercise. Shows up at 6:30am regardless of how late the night was", "weekday", "#16a34a", 6.5, 65, 7.8, 20.4},
		{"The Recoverer", "Rest-focused days: naps, reading, low intensity, home-bound. Recharges the human battery", "any", "#dc2626", 14.0, 80, 6.9, 15.7},
	}
	for _, g := range data {
		pool.Exec(`
			INSERT INTO behavioral_genres (name, description, avg_start_hour, avg_duration, avg_enjoyment, frequency_pct, typical_day, color_hex)
			VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
			g.name, g.desc, g.hour, g.dur, g.enj, g.freq, g.day, g.color)
	}
	return nil
}

func max1(n int) int {
	if n < 1 { return 1 }
	return n
}
func clamp(v, lo, hi int) int {
	if v < lo { return lo }
	if v > hi { return hi }
	return v
}
