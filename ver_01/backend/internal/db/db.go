package db

import (
	"database/sql"
	"fmt"
	"log"
	"time"
)

type DB struct {
	*sql.DB
}

func NewPool(dsn string) (*DB, error) {
	sqldb, err := sql.Open("postgres", dsn)
	if err != nil {
		return nil, fmt.Errorf("open: %w", err)
	}
	sqldb.SetMaxOpenConns(20)
	sqldb.SetMaxIdleConns(5)
	sqldb.SetConnMaxLifetime(5 * time.Minute)
	if err := sqldb.Ping(); err != nil {
		return nil, fmt.Errorf("ping: %w", err)
	}
	log.Println("✅ Postgres connected")
	return &DB{sqldb}, nil
}
