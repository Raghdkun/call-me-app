package database

import (
	"context"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
)

const (
	dbMaxRetries = 10
	dbRetryDelay = 2 * time.Second
)

// NewPostgres creates a new PostgreSQL connection pool with retry on transient
// startup failures (e.g. DNS not yet available inside Docker network).
func NewPostgres(cfg config.DatabaseConfig) (*pgxpool.Pool, error) {
	poolCfg, err := pgxpool.ParseConfig(cfg.DSN())
	if err != nil {
		return nil, fmt.Errorf("parse database config: %w", err)
	}

	poolCfg.MaxConns = 20
	poolCfg.MinConns = 2
	poolCfg.MaxConnLifetime = 30 * time.Minute
	poolCfg.MaxConnIdleTime = 5 * time.Minute
	poolCfg.HealthCheckPeriod = 30 * time.Second

	var pool *pgxpool.Pool
	for attempt := 1; attempt <= dbMaxRetries; attempt++ {
		ctx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
		pool, err = pgxpool.NewWithConfig(ctx, poolCfg)
		if err == nil {
			err = pool.Ping(ctx)
		}
		cancel()

		if err == nil {
			break
		}
		if attempt == dbMaxRetries {
			if pool != nil {
				pool.Close()
			}
			return nil, fmt.Errorf("ping database: %w", err)
		}
		log.Warn().Err(err).Int("attempt", attempt).Int("max", dbMaxRetries).
			Msgf("postgres not ready, retrying in %s", dbRetryDelay)
		time.Sleep(dbRetryDelay)
	}

	log.Info().Str("host", cfg.Host).Str("db", cfg.Name).Msg("connected to PostgreSQL")
	return pool, nil
}
