package tests

import (
	"testing"

	"github.com/callme/callme-auth/internal/utils"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestHashPassword(t *testing.T) {
	password := "SecureP@ss123"
	hash, err := utils.HashPassword(password)
	require.NoError(t, err)
	assert.NotEmpty(t, hash)
	assert.NotEqual(t, password, hash)
}

func TestCheckPassword(t *testing.T) {
	password := "SecureP@ss123"
	hash, err := utils.HashPassword(password)
	require.NoError(t, err)

	assert.True(t, utils.CheckPassword(password, hash), "correct password should match")
	assert.False(t, utils.CheckPassword("wrongpassword", hash), "wrong password should not match")
}

func TestGenerateRandomToken(t *testing.T) {
	token1, err := utils.GenerateRandomToken(32)
	require.NoError(t, err)
	assert.Len(t, token1, 64) // 32 bytes = 64 hex chars

	token2, err := utils.GenerateRandomToken(32)
	require.NoError(t, err)
	assert.NotEqual(t, token1, token2, "tokens should be unique")
}

func TestHashToken(t *testing.T) {
	raw := "test-token-value"
	hash := utils.HashToken(raw)
	assert.NotEmpty(t, hash)
	assert.Len(t, hash, 64) // SHA-256 = 64 hex chars

	// Same input should produce same hash
	hash2 := utils.HashToken(raw)
	assert.Equal(t, hash, hash2)

	// Different input should produce different hash
	hash3 := utils.HashToken("different-token")
	assert.NotEqual(t, hash, hash3)
}
