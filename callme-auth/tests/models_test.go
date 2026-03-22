package tests

import (
	"testing"
	"time"

	"github.com/callme/callme-auth/internal/models"
	"github.com/google/uuid"
	"github.com/stretchr/testify/assert"
)

func TestUser_IsActive(t *testing.T) {
	user := &models.User{Status: "active"}
	assert.True(t, user.IsActive())

	user.Status = "inactive"
	assert.False(t, user.IsActive())

	user.Status = "suspended"
	assert.False(t, user.IsActive())
}

func TestUser_IsLocked(t *testing.T) {
	user := &models.User{}
	assert.False(t, user.IsLocked(), "no locked_until should not be locked")

	past := time.Now().Add(-1 * time.Hour)
	user.LockedUntil = &past
	assert.False(t, user.IsLocked(), "past locked_until should not be locked")

	future := time.Now().Add(1 * time.Hour)
	user.LockedUntil = &future
	assert.True(t, user.IsLocked(), "future locked_until should be locked")
}

func TestUser_IsEmailVerified(t *testing.T) {
	user := &models.User{}
	assert.False(t, user.IsEmailVerified())

	now := time.Now()
	user.EmailVerifiedAt = &now
	assert.True(t, user.IsEmailVerified())
}

func TestRefreshToken_IsValid(t *testing.T) {
	future := time.Now().Add(24 * time.Hour)

	t.Run("valid token", func(t *testing.T) {
		rt := &models.RefreshToken{
			ID:        uuid.New(),
			ExpiresAt: future,
			RevokedAt: nil,
		}
		assert.True(t, rt.IsValid())
	})

	t.Run("expired token", func(t *testing.T) {
		past := time.Now().Add(-1 * time.Hour)
		rt := &models.RefreshToken{
			ID:        uuid.New(),
			ExpiresAt: past,
			RevokedAt: nil,
		}
		assert.False(t, rt.IsValid())
	})

	t.Run("revoked token", func(t *testing.T) {
		now := time.Now()
		rt := &models.RefreshToken{
			ID:        uuid.New(),
			ExpiresAt: future,
			RevokedAt: &now,
		}
		assert.False(t, rt.IsValid())
	})
}
