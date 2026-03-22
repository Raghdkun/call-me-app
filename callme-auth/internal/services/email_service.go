package services

import (
	"fmt"
	"net/smtp"

	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
)

// EmailService sends transactional emails via SMTP.
type EmailService struct {
	host string
	addr string
	from string
}

// NewEmailService creates a new EmailService.
func NewEmailService(cfg config.MailConfig) *EmailService {
	return &EmailService{
		host: cfg.Host,
		addr: fmt.Sprintf("%s:%s", cfg.Host, cfg.Port),
		from: cfg.From,
	}
}

// SendVerificationEmail sends an email-verification link.
func (s *EmailService) SendVerificationEmail(to, name, token string) error {
	subject := "Verify your email - Call Me"
	// In production, use a proper HTML template engine.
	link := fmt.Sprintf("https://callme.sy/verify-email?token=%s", token)
	body := fmt.Sprintf(
		"Hello %s,\n\nPlease verify your email by clicking the link below:\n%s\n\nThis link expires in 24 hours.\n\nThanks,\nCall Me Team",
		name, link,
	)
	return s.send(to, subject, body)
}

// SendPasswordResetEmail sends a password-reset link.
func (s *EmailService) SendPasswordResetEmail(to, name, token string) error {
	subject := "Reset your password - Call Me"
	link := fmt.Sprintf("https://callme.sy/reset-password?token=%s", token)
	body := fmt.Sprintf(
		"Hello %s,\n\nA password reset was requested for your account. Click the link below to set a new password:\n%s\n\nThis link expires in 1 hour. If you didn't request this, ignore this email.\n\nThanks,\nCall Me Team",
		name, link,
	)
	return s.send(to, subject, body)
}

// send dispatches an email via plain SMTP (no auth for MailHog in dev).
func (s *EmailService) send(to, subject, body string) error {
	msg := fmt.Sprintf(
		"From: %s\r\nTo: %s\r\nSubject: %s\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=\"utf-8\"\r\n\r\n%s",
		s.from, to, subject, body,
	)
	err := smtp.SendMail(s.addr, nil, s.from, []string{to}, []byte(msg))
	if err != nil {
		log.Warn().Err(err).Str("to", to).Str("subject", subject).Msg("failed to send email")
		return fmt.Errorf("send email: %w", err)
	}
	log.Info().Str("to", to).Str("subject", subject).Msg("email sent")
	return nil
}
