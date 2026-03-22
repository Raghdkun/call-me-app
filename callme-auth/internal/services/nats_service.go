package services

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/nats-io/nats.go"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
)

// Predefined NATS subjects for user events.
const (
	SubjectUserRegistered  = "user.registered"
	SubjectUserUpdated     = "user.updated"
	SubjectUserDeactivated = "user.deactivated"
	SubjectUserDeleted     = "user.deleted"
	SubjectPasswordChanged = "user.password_changed"
)

// NATSService wraps the NATS connection and provides publish helpers.
type NATSService struct {
	conn *nats.Conn
}

// NewNATSService connects to the NATS server.
func NewNATSService(cfg config.NATSConfig) (*NATSService, error) {
	nc, err := nats.Connect(cfg.URL,
		nats.RetryOnFailedConnect(true),
		nats.MaxReconnects(60),
		nats.DisconnectErrHandler(func(nc *nats.Conn, err error) {
			log.Warn().Err(err).Msg("nats disconnected")
		}),
		nats.ReconnectHandler(func(nc *nats.Conn) {
			log.Info().Str("url", nc.ConnectedUrl()).Msg("nats reconnected")
		}),
	)
	if err != nil {
		return nil, fmt.Errorf("nats connect: %w", err)
	}
	log.Info().Str("url", cfg.URL).Msg("nats connected")
	return &NATSService{conn: nc}, nil
}

// Publish sends a JSON-encoded payload to the given subject.
func (s *NATSService) Publish(_ context.Context, subject string, payload interface{}) error {
	data, err := json.Marshal(payload)
	if err != nil {
		return fmt.Errorf("nats marshal: %w", err)
	}
	if err := s.conn.Publish(subject, data); err != nil {
		return fmt.Errorf("nats publish %s: %w", subject, err)
	}
	log.Debug().Str("subject", subject).RawJSON("payload", data).Msg("nats event published")
	return nil
}

// Close gracefully drains and closes the NATS connection.
func (s *NATSService) Close() {
	if s.conn != nil {
		_ = s.conn.Drain()
	}
}
