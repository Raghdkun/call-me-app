package database

import (
	"context"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
)

const (
	redisMaxRetries = 10
	redisRetryDelay = 2 * time.Second
)

// NewRedis creates a new Redis client with retry on startup.
func NewRedis(cfg config.RedisConfig) (*redis.Client, error) {
	client := redis.NewClient(&redis.Options{
		Addr:     cfg.Addr(),
		Password: cfg.Password,
		DB:       cfg.DB,
	})

	var err error
	for attempt := 1; attempt <= redisMaxRetries; attempt++ {
		err = client.Ping(context.Background()).Err()
		if err == nil {
			break
		}
		if attempt == redisMaxRetries {
			_ = client.Close()
			return nil, fmt.Errorf("ping redis: %w", err)
		}
		log.Warn().Err(err).Int("attempt", attempt).Int("max", redisMaxRetries).
			Msgf("redis not ready, retrying in %s", redisRetryDelay)
		time.Sleep(redisRetryDelay)
	}

	log.Info().Str("addr", cfg.Addr()).Int("db", cfg.DB).Msg("connected to Redis")
	return client, nil
}
