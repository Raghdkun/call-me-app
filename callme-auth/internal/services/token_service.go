package services

import (
	"context"
	"crypto/rsa"
	"fmt"
	"os"
	"time"

	"github.com/golang-jwt/jwt/v5"
	"github.com/google/uuid"
	"github.com/redis/go-redis/v9"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
)

// Default audiences that accept tokens.
var defaultAudiences = jwt.ClaimStrings{
	"callme-api", "callme-front", "callme-dashboard", "callme-pos", "callme-mobile",
}

// AccessTokenClaims are the claims embedded inside every JWT access token.
type AccessTokenClaims struct {
	jwt.RegisteredClaims
	Name        string   `json:"name"`
	Email       string   `json:"email"`
	Roles       []string `json:"roles"`
	Permissions []string `json:"permissions"`
}

// TokenService handles JWT creation, validation and blacklisting.
type TokenService struct {
	privateKey *rsa.PrivateKey
	publicKey  *rsa.PublicKey
	rdb        *redis.Client
	cfg        config.JWTConfig
}

// NewTokenService loads the RSA keys and returns a ready TokenService.
func NewTokenService(cfg config.JWTConfig, rdb *redis.Client) (*TokenService, error) {
	privBytes, err := os.ReadFile(cfg.PrivateKeyPath)
	if err != nil {
		return nil, fmt.Errorf("read private key: %w", err)
	}
	privKey, err := jwt.ParseRSAPrivateKeyFromPEM(privBytes)
	if err != nil {
		return nil, fmt.Errorf("parse private key: %w", err)
	}

	pubBytes, err := os.ReadFile(cfg.PublicKeyPath)
	if err != nil {
		return nil, fmt.Errorf("read public key: %w", err)
	}
	pubKey, err := jwt.ParseRSAPublicKeyFromPEM(pubBytes)
	if err != nil {
		return nil, fmt.Errorf("parse public key: %w", err)
	}

	return &TokenService{
		privateKey: privKey,
		publicKey:  pubKey,
		rdb:        rdb,
		cfg:        cfg,
	}, nil
}

// GenerateAccessToken creates a signed RS256 JWT for the given claims.
func (s *TokenService) GenerateAccessToken(userID uuid.UUID, name, email string, roles, permissions []string) (string, string, error) {
	jti := uuid.New().String()
	now := time.Now().UTC()

	claims := AccessTokenClaims{
		RegisteredClaims: jwt.RegisteredClaims{
			Subject:   userID.String(),
			Issuer:    s.cfg.Issuer,
			Audience:  defaultAudiences,
			ExpiresAt: jwt.NewNumericDate(now.Add(s.cfg.AccessTokenTTL)),
			IssuedAt:  jwt.NewNumericDate(now),
			ID:        jti,
		},
		Name:        name,
		Email:       email,
		Roles:       roles,
		Permissions: permissions,
	}

	token := jwt.NewWithClaims(jwt.SigningMethodRS256, claims)
	signed, err := token.SignedString(s.privateKey)
	if err != nil {
		return "", "", fmt.Errorf("sign access token: %w", err)
	}
	return signed, jti, nil
}

// ValidateAccessToken parses and validates a JWT, returning its claims.
func (s *TokenService) ValidateAccessToken(tokenString string) (*AccessTokenClaims, error) {
	token, err := jwt.ParseWithClaims(tokenString, &AccessTokenClaims{}, func(t *jwt.Token) (interface{}, error) {
		if _, ok := t.Method.(*jwt.SigningMethodRSA); !ok {
			return nil, fmt.Errorf("unexpected signing method: %v", t.Header["alg"])
		}
		return s.publicKey, nil
	},
		jwt.WithIssuer(s.cfg.Issuer),
		jwt.WithValidMethods([]string{"RS256"}),
	)
	if err != nil {
		return nil, fmt.Errorf("parse token: %w", err)
	}

	claims, ok := token.Claims.(*AccessTokenClaims)
	if !ok || !token.Valid {
		return nil, fmt.Errorf("invalid token claims")
	}

	// Check Redis blacklist
	if s.IsBlacklisted(context.Background(), claims.ID) {
		return nil, fmt.Errorf("token has been revoked")
	}

	return claims, nil
}

// BlacklistToken adds a JTI to the Redis blacklist until the token's natural expiry.
func (s *TokenService) BlacklistToken(ctx context.Context, jti string, expiresAt time.Time) error {
	ttl := time.Until(expiresAt)
	if ttl <= 0 {
		return nil // already expired
	}
	return s.rdb.Set(ctx, "blacklist:"+jti, "1", ttl).Err()
}

// IsBlacklisted checks whether a JTI exists in the Redis blacklist.
func (s *TokenService) IsBlacklisted(ctx context.Context, jti string) bool {
	val, err := s.rdb.Exists(ctx, "blacklist:"+jti).Result()
	if err != nil {
		log.Warn().Err(err).Str("jti", jti).Msg("redis blacklist check failed")
		return false
	}
	return val > 0
}

// AccessTokenTTLSeconds returns the TTL in seconds (used in API responses).
func (s *TokenService) AccessTokenTTLSeconds() int64 {
	return int64(s.cfg.AccessTokenTTL.Seconds())
}

// RefreshTokenTTL returns the configured refresh token duration.
func (s *TokenService) RefreshTokenTTL() time.Duration {
	return s.cfg.RefreshTokenTTL
}

// PublicKey returns the public key (for internal endpoints that share it).
func (s *TokenService) PublicKey() *rsa.PublicKey {
	return s.publicKey
}
