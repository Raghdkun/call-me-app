package tests

import (
	"crypto/rand"
	"crypto/rsa"
	"crypto/x509"
	"encoding/pem"
	"os"
	"path/filepath"
	"testing"

	"github.com/redis/go-redis/v9"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/callme/callme-auth/internal/config"
	"github.com/callme/callme-auth/internal/services"
	"github.com/google/uuid"
)

// generateTestKeys creates temporary RSA keys for testing.
func generateTestKeys(t *testing.T) (string, string) {
	t.Helper()
	privKey, err := rsa.GenerateKey(rand.Reader, 2048)
	require.NoError(t, err)

	dir := t.TempDir()
	privPath := filepath.Join(dir, "private.pem")
	pubPath := filepath.Join(dir, "public.pem")

	privPEM := pem.EncodeToMemory(&pem.Block{
		Type:  "RSA PRIVATE KEY",
		Bytes: x509.MarshalPKCS1PrivateKey(privKey),
	})
	err = os.WriteFile(privPath, privPEM, 0600)
	require.NoError(t, err)

	pubPEM := pem.EncodeToMemory(&pem.Block{
		Type:  "RSA PUBLIC KEY",
		Bytes: x509.MarshalPKCS1PublicKey(&privKey.PublicKey),
	})
	err = os.WriteFile(pubPath, pubPEM, 0600)
	require.NoError(t, err)

	return privPath, pubPath
}

func TestTokenService_GenerateAndValidate(t *testing.T) {
	privPath, pubPath := generateTestKeys(t)

	// Use a mock Redis (no actual connection needed for this test)
	rdb := redis.NewClient(&redis.Options{
		Addr: "localhost:63790", // intentionally wrong to avoid needing real Redis
	})

	cfg := config.JWTConfig{
		PrivateKeyPath:  privPath,
		PublicKeyPath:   pubPath,
		AccessTokenTTL:  900_000_000_000, // 15 min in nanoseconds
		RefreshTokenTTL: 720 * 3600_000_000_000,
		Issuer:          "callme-auth-test",
	}

	svc, err := services.NewTokenService(cfg, rdb)
	require.NoError(t, err)

	userID := uuid.New()
	roles := []string{"customer"}
	permissions := []string{"orders.view", "orders.create"}

	token, jti, err := svc.GenerateAccessToken(userID, "Test User", "test@example.com", roles, permissions)
	require.NoError(t, err)
	assert.NotEmpty(t, token)
	assert.NotEmpty(t, jti)

	// Validate (blacklist check will fail silently since Redis isn't running)
	claims, err := svc.ValidateAccessToken(token)
	require.NoError(t, err)
	assert.Equal(t, userID.String(), claims.Subject)
	assert.Equal(t, "Test User", claims.Name)
	assert.Equal(t, "test@example.com", claims.Email)
	assert.Equal(t, roles, claims.Roles)
	assert.Equal(t, permissions, claims.Permissions)
	assert.Equal(t, "callme-auth-test", claims.Issuer)
}

func TestTokenService_InvalidToken(t *testing.T) {
	privPath, pubPath := generateTestKeys(t)

	rdb := redis.NewClient(&redis.Options{
		Addr: "localhost:63790",
	})

	cfg := config.JWTConfig{
		PrivateKeyPath:  privPath,
		PublicKeyPath:   pubPath,
		AccessTokenTTL:  900_000_000_000,
		RefreshTokenTTL: 720 * 3600_000_000_000,
		Issuer:          "callme-auth-test",
	}

	svc, err := services.NewTokenService(cfg, rdb)
	require.NoError(t, err)

	_, err = svc.ValidateAccessToken("invalid-token-string")
	assert.Error(t, err)
}
