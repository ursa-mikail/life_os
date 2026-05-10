package main

import (
	"context"
	"database/sql"
	"log"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/lifeos/backend/internal/db"
	"github.com/lifeos/backend/internal/handlers"
	"github.com/lifeos/backend/internal/wsock"
	_ "github.com/lib/pq"
)

func main() {
	dsn := os.Getenv("DATABASE_URL")
	if dsn == "" {
		dsn = "host=postgres user=lifeos password=lifeos dbname=lifeos sslmode=disable"
	}

	pool, err := db.NewPool(dsn)
	if err != nil {
		log.Fatalf("❌ DB connect failed: %v", err)
	}
	defer pool.Close()

	if err := db.RunMigrations(pool); err != nil {
		log.Fatalf("❌ Migrations failed: %v", err)
	}
	if err := db.SeedIfEmpty(pool); err != nil {
		log.Printf("⚠️  Seed warning: %v", err)
	}

	hub := wsock.NewHub()
	go hub.Run()
	go wsock.StartBroadcaster(hub, pool.DB)

	h := handlers.New(pool.DB, hub)

	mux := http.NewServeMux()
	mux.HandleFunc("/api/search", cors(h.Search))
	mux.HandleFunc("/api/autocomplete", cors(h.Autocomplete))
	mux.HandleFunc("/api/rhythms", cors(h.Rhythms))
	mux.HandleFunc("/api/chaos", cors(h.ChaosIndex))
	mux.HandleFunc("/api/trends", cors(h.Trends))
	mux.HandleFunc("/api/correlations", cors(h.Correlations))
	mux.HandleFunc("/api/triggers", cors(h.Triggers))
	mux.HandleFunc("/api/genres", cors(h.Genres))
	mux.HandleFunc("/api/events/recent", cors(h.RecentEvents))
	mux.HandleFunc("/ws", h.WebSocket)
	mux.HandleFunc("/health", func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Content-Type", "application/json")
		w.Write([]byte(`{"status":"ok","service":"lifeos-backend"}`))
	})

	srv := &http.Server{
		Addr:         ":8080",
		Handler:      mux,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 30 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	log.Println("🚀 LifeOS backend listening on :8080")
	go func() {
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatalf("server: %v", err)
		}
	}()

	q := make(chan os.Signal, 1)
	signal.Notify(q, syscall.SIGINT, syscall.SIGTERM)
	<-q
	log.Println("📴 Shutting down...")
	ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()
	srv.Shutdown(ctx)
}

func cors(next http.HandlerFunc) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		w.Header().Set("Access-Control-Allow-Origin", "*")
		w.Header().Set("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
		w.Header().Set("Access-Control-Allow-Headers", "Content-Type, Authorization")
		if r.Method == http.MethodOptions {
			w.WriteHeader(http.StatusNoContent)
			return
		}
		next(w, r)
	}
}

// Ensure sql.DB is exported from db package via wrapper
var _ *sql.DB
