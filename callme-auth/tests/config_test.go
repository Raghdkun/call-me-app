package tests

import (
	"testing"

	"github.com/callme/callme-auth/internal/config"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestConfigLoad(t *testing.T) {
	cfg, err := config.Load()
	require.NoError(t, err)
	assert.NotNil(t, cfg)
	assert.Equal(t, "callme-auth", cfg.App.Name)
	assert.NotEmpty(t, cfg.App.Port)
	assert.NotEmpty(t, cfg.DB.Host)
	assert.NotEmpty(t, cfg.JWT.Issuer)
}
