package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
	"time"

	"github.com/joho/godotenv"
)

// Config holds all configuration for the auth service.
type Config struct {
	App      AppConfig
	DB       DatabaseConfig
	Redis    RedisConfig
	JWT      JWTConfig
	NATS     NATSConfig
	CORS     CORSConfig
	Mail     MailConfig
	Internal InternalConfig
}

type AppConfig struct {
	Name string
	Env  string
	Port string
}

type DatabaseConfig struct {
	Host     string
	Port     string
	Name     string
	User     string
	Password string
	SSLMode  string
}

// DSN returns the PostgreSQL connection string.
func (d DatabaseConfig) DSN() string {
	return fmt.Sprintf(
		"postgres://%s:%s@%s:%s/%s?sslmode=%s",
		d.User, d.Password, d.Host, d.Port, d.Name, d.SSLMode,
	)
}

type RedisConfig struct {
	Host     string
	Port     string
	Password string
	DB       int
}

// Addr returns the Redis address in host:port format.
func (r RedisConfig) Addr() string {
	return fmt.Sprintf("%s:%s", r.Host, r.Port)
}

type JWTConfig struct {
	PrivateKeyPath  string
	PublicKeyPath   string
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration
	Issuer          string
}

type NATSConfig struct {
	URL string
}

type CORSConfig struct {
	Origins []string
}

type MailConfig struct {
	Host string
	Port string
	From string
}

type InternalConfig struct {
	ServiceKey string
}

// Load reads configuration from environment variables.
// In development, it also loads from .env file.
func Load() (*Config, error) {
	// Load .env file if it exists (dev only)
	_ = godotenv.Load()

	redisDB, _ := strconv.Atoi(getEnv("REDIS_DB", "4"))
	accessTTL, err := time.ParseDuration(getEnv("JWT_ACCESS_TOKEN_TTL", "15m"))
	if err != nil {
		accessTTL = 15 * time.Minute
	}
	refreshTTL, err := time.ParseDuration(getEnv("JWT_REFRESH_TOKEN_TTL", "168h"))
	if err != nil {
		refreshTTL = 7 * 24 * time.Hour
	}

	origins := strings.Split(getEnv("CORS_ORIGINS", "http://localhost:3000,http://localhost:3001,http://localhost:3002"), ",")

	cfg := &Config{
		App: AppConfig{
			Name: getEnv("APP_NAME", "callme-auth"),
			Env:  getEnv("APP_ENV", "development"),
			Port: getEnv("PORT", "8000"),
		},
		DB: DatabaseConfig{
			Host:     getEnv("DB_HOST", "localhost"),
			Port:     getEnv("DB_PORT", "5433"),
			Name:     getEnv("DB_NAME", "callme_auth"),
			User:     getEnv("DB_USER", "callme_auth"),
			Password: getEnv("DB_PASSWORD", "secret"),
			SSLMode:  getEnv("DB_SSLMODE", "disable"),
		},
		Redis: RedisConfig{
			Host:     getEnv("REDIS_HOST", "localhost"),
			Port:     getEnv("REDIS_PORT", "6379"),
			Password: getEnv("REDIS_PASSWORD", "secret"),
			DB:       redisDB,
		},
		JWT: JWTConfig{
			PrivateKeyPath:  getEnv("JWT_PRIVATE_KEY_PATH", "./keys/private.pem"),
			PublicKeyPath:   getEnv("JWT_PUBLIC_KEY_PATH", "./keys/public.pem"),
			AccessTokenTTL:  accessTTL,
			RefreshTokenTTL: refreshTTL,
			Issuer:          getEnv("JWT_ISSUER", "callme-auth"),
		},
		NATS: NATSConfig{
			URL: getEnv("NATS_URL", "nats://localhost:4222"),
		},
		CORS: CORSConfig{
			Origins: origins,
		},
		Mail: MailConfig{
			Host: getEnv("MAIL_HOST", "localhost"),
			Port: getEnv("MAIL_PORT", "1025"),
			From: getEnv("MAIL_FROM", "noreply@callme.sy"),
		},
		Internal: InternalConfig{
			ServiceKey: getEnv("INTERNAL_SERVICE_KEY", "change-me-in-production"),
		},
	}

	return cfg, nil
}

func getEnv(key, defaultValue string) string {
	if value, exists := os.LookupEnv(key); exists {
		return value
	}
	return defaultValue
}
