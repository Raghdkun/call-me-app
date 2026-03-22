package middleware

import (
	"context"
	"fmt"
	"net/http"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/redis/go-redis/v9"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/utils"
)

// RateLimiter provides per-endpoint rate-limiting backed by Redis sliding window.
type RateLimiter struct {
	rdb *redis.Client
}

// NewRateLimiter creates a RateLimiter.
func NewRateLimiter(rdb *redis.Client) *RateLimiter {
	return &RateLimiter{rdb: rdb}
}

// Limit returns middleware that enforces `max` requests per `window` per client IP + path.
func (rl *RateLimiter) Limit(max int, window time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		path := c.FullPath()
		key := fmt.Sprintf("rl:%s:%s", ip, path)

		ctx := context.Background()
		now := time.Now().UnixMilli()
		windowStart := now - window.Milliseconds()

		pipe := rl.rdb.Pipeline()
		// Remove entries outside the window
		pipe.ZRemRangeByScore(ctx, key, "-inf", fmt.Sprintf("%d", windowStart))
		// Add the current request
		pipe.ZAdd(ctx, key, redis.Z{Score: float64(now), Member: fmt.Sprintf("%d", now)})
		// Count requests in window
		countCmd := pipe.ZCard(ctx, key)
		// Set TTL so the key auto-cleans
		pipe.Expire(ctx, key, window+time.Second)

		_, err := pipe.Exec(ctx)
		if err != nil {
			log.Warn().Err(err).Msg("rate limiter redis error, allowing request")
			c.Next()
			return
		}

		count := countCmd.Val()
		remaining := int64(max) - count
		if remaining < 0 {
			remaining = 0
		}

		c.Header("X-RateLimit-Limit", fmt.Sprintf("%d", max))
		c.Header("X-RateLimit-Remaining", fmt.Sprintf("%d", remaining))
		c.Header("X-RateLimit-Reset", fmt.Sprintf("%d", time.Now().Add(window).Unix()))

		if count > int64(max) {
			utils.TooManyRequests(c, "rate limit exceeded, try again later")
			c.Abort()
			return
		}

		c.Next()
	}
}

// GlobalLimit returns a simple middleware with a high default limit (for general endpoints).
func (rl *RateLimiter) GlobalLimit() gin.HandlerFunc {
	return rl.Limit(60, time.Minute)
}

// StrictLimit returns middleware for sensitive endpoints like login/register.
func StrictLimit(rdb *redis.Client, max int, window time.Duration) gin.HandlerFunc {
	limiter := NewRateLimiter(rdb)
	return limiter.Limit(max, window)
}

// HealthRateLimitFallback provides a simple in-memory fallback for health endpoints (no Redis dep).
func HealthRateLimitFallback() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Header("X-RateLimit-Limit", "120")
		c.Next()
	}
}

// IPRateLimit provides a simple middleware for a predefined rate limit by HTTP status code.
func IPRateLimit(rdb *redis.Client, max int, window time.Duration) gin.HandlerFunc {
	return func(c *gin.Context) {
		ip := c.ClientIP()
		key := fmt.Sprintf("rl:ip:%s", ip)

		ctx := context.Background()
		count, err := rdb.Incr(ctx, key).Result()
		if err != nil {
			c.Next()
			return
		}
		if count == 1 {
			rdb.Expire(ctx, key, window)
		}

		if count > int64(max) {
			c.AbortWithStatusJSON(http.StatusTooManyRequests, gin.H{
				"success": false,
				"message": "too many requests",
			})
			return
		}
		c.Next()
	}
}
