package repository

import (
	"context"
	"crypto/sha256"
	"encoding/hex"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/callme/callme-auth/internal/models"
)

// TokenRepository handles token database operations (refresh tokens, password resets, email verifications, audit logs).
type TokenRepository struct {
	db *pgxpool.Pool
}

// NewTokenRepository creates a new TokenRepository.
func NewTokenRepository(db *pgxpool.Pool) *TokenRepository {
	return &TokenRepository{db: db}
}

// --- Refresh Token ---

// CreateRefreshToken stores a new refresh token (hashed).
func (t *TokenRepository) CreateRefreshToken(ctx context.Context, token *models.RefreshToken) error {
	query := `INSERT INTO refresh_tokens (id, user_id, token_hash, device_name, ip_address, expires_at, created_at)
	          VALUES ($1, $2, $3, $4, $5, $6, $7)`
	token.ID = uuid.New()
	token.CreatedAt = time.Now().UTC()
	_, err := t.db.Exec(ctx, query, token.ID, token.UserID, token.TokenHash, token.DeviceName, token.IPAddress, token.ExpiresAt, token.CreatedAt)
	return err
}

// GetRefreshTokenByHash retrieves a refresh token by its SHA-256 hash.
func (t *TokenRepository) GetRefreshTokenByHash(ctx context.Context, rawToken string) (*models.RefreshToken, error) {
	hash := hashToken(rawToken)
	query := `SELECT id, user_id, token_hash, device_name, ip_address, expires_at, revoked_at, created_at
	          FROM refresh_tokens WHERE token_hash = $1`
	var tok models.RefreshToken
	err := t.db.QueryRow(ctx, query, hash).Scan(
		&tok.ID, &tok.UserID, &tok.TokenHash, &tok.DeviceName, &tok.IPAddress, &tok.ExpiresAt, &tok.RevokedAt, &tok.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("get refresh token: %w", err)
	}
	return &tok, nil
}

// RevokeRefreshToken marks a refresh token as revoked.
func (t *TokenRepository) RevokeRefreshToken(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE refresh_tokens SET revoked_at = NOW() WHERE id = $1`
	_, err := t.db.Exec(ctx, query, id)
	return err
}

// RevokeAllUserRefreshTokens revokes all refresh tokens for a user.
func (t *TokenRepository) RevokeAllUserRefreshTokens(ctx context.Context, userID uuid.UUID) error {
	query := `UPDATE refresh_tokens SET revoked_at = NOW() WHERE user_id = $1 AND revoked_at IS NULL`
	_, err := t.db.Exec(ctx, query, userID)
	return err
}

// CleanupExpiredTokens removes expired refresh tokens.
func (t *TokenRepository) CleanupExpiredTokens(ctx context.Context) (int64, error) {
	query := `DELETE FROM refresh_tokens WHERE expires_at < NOW()`
	tag, err := t.db.Exec(ctx, query)
	if err != nil {
		return 0, err
	}
	return tag.RowsAffected(), nil
}

// --- Password Reset ---

// CreatePasswordReset stores a new password reset token (hashed).
func (t *TokenRepository) CreatePasswordReset(ctx context.Context, reset *models.PasswordReset) error {
	query := `INSERT INTO password_resets (id, user_id, token_hash, expires_at, created_at)
	          VALUES ($1, $2, $3, $4, $5)`
	reset.ID = uuid.New()
	reset.CreatedAt = time.Now().UTC()
	_, err := t.db.Exec(ctx, query, reset.ID, reset.UserID, reset.TokenHash, reset.ExpiresAt, reset.CreatedAt)
	return err
}

// GetValidPasswordReset retrieves a valid (not used, not expired) password reset by token hash.
func (t *TokenRepository) GetValidPasswordReset(ctx context.Context, rawToken string) (*models.PasswordReset, error) {
	hash := hashToken(rawToken)
	query := `SELECT id, user_id, token_hash, expires_at, used_at, created_at
	          FROM password_resets
	          WHERE token_hash = $1 AND used_at IS NULL AND expires_at > NOW()`
	var pr models.PasswordReset
	err := t.db.QueryRow(ctx, query, hash).Scan(
		&pr.ID, &pr.UserID, &pr.TokenHash, &pr.ExpiresAt, &pr.UsedAt, &pr.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("get password reset: %w", err)
	}
	return &pr, nil
}

// MarkPasswordResetUsed marks a password reset as used.
func (t *TokenRepository) MarkPasswordResetUsed(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE password_resets SET used_at = NOW() WHERE id = $1`
	_, err := t.db.Exec(ctx, query, id)
	return err
}

// InvalidateUserPasswordResets invalidates all active resets for a user.
func (t *TokenRepository) InvalidateUserPasswordResets(ctx context.Context, userID uuid.UUID) error {
	query := `UPDATE password_resets SET used_at = NOW() WHERE user_id = $1 AND used_at IS NULL`
	_, err := t.db.Exec(ctx, query, userID)
	return err
}

// --- Email Verification ---

// CreateEmailVerification stores a new email verification token.
func (t *TokenRepository) CreateEmailVerification(ctx context.Context, ev *models.EmailVerification) error {
	query := `INSERT INTO email_verifications (id, user_id, token_hash, expires_at, created_at)
	          VALUES ($1, $2, $3, $4, $5)`
	ev.ID = uuid.New()
	ev.CreatedAt = time.Now().UTC()
	_, err := t.db.Exec(ctx, query, ev.ID, ev.UserID, ev.TokenHash, ev.ExpiresAt, ev.CreatedAt)
	return err
}

// GetValidEmailVerification retrieves a valid email verification token.
func (t *TokenRepository) GetValidEmailVerification(ctx context.Context, rawToken string) (*models.EmailVerification, error) {
	hash := hashToken(rawToken)
	query := `SELECT id, user_id, token_hash, expires_at, verified_at, created_at
	          FROM email_verifications
	          WHERE token_hash = $1 AND verified_at IS NULL AND expires_at > NOW()`
	var ev models.EmailVerification
	err := t.db.QueryRow(ctx, query, hash).Scan(
		&ev.ID, &ev.UserID, &ev.TokenHash, &ev.ExpiresAt, &ev.VerifiedAt, &ev.CreatedAt,
	)
	if err != nil {
		if errors.Is(err, pgx.ErrNoRows) {
			return nil, ErrNotFound
		}
		return nil, fmt.Errorf("get email verification: %w", err)
	}
	return &ev, nil
}

// MarkEmailVerified marks an email verification as verified.
func (t *TokenRepository) MarkEmailVerified(ctx context.Context, id uuid.UUID) error {
	query := `UPDATE email_verifications SET verified_at = NOW() WHERE id = $1`
	_, err := t.db.Exec(ctx, query, id)
	return err
}

// --- Audit Log ---

// CreateAuditLog inserts a new audit log entry.
func (t *TokenRepository) CreateAuditLog(ctx context.Context, log *models.AuditLog) error {
	query := `INSERT INTO audit_logs (id, user_id, action, ip_address, user_agent, metadata, created_at)
	          VALUES ($1, $2, $3, $4, $5, $6, $7)`
	log.ID = uuid.New()
	log.CreatedAt = time.Now().UTC()
	_, err := t.db.Exec(ctx, query, log.ID, log.UserID, log.Action, log.IPAddress, log.UserAgent, log.Metadata, log.CreatedAt)
	return err
}

// GetAuditLogs retrieves audit logs for a user.
func (t *TokenRepository) GetAuditLogs(ctx context.Context, userID uuid.UUID, limit, offset int) ([]models.AuditLog, error) {
	query := `SELECT id, user_id, action, ip_address, user_agent, metadata, created_at
	          FROM audit_logs WHERE user_id = $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3`
	rows, err := t.db.Query(ctx, query, userID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	var logs []models.AuditLog
	for rows.Next() {
		var l models.AuditLog
		if err := rows.Scan(&l.ID, &l.UserID, &l.Action, &l.IPAddress, &l.UserAgent, &l.Metadata, &l.CreatedAt); err != nil {
			return nil, err
		}
		logs = append(logs, l)
	}
	return logs, nil
}

// hashToken returns the SHA-256 hex digest of a raw token.
func hashToken(raw string) string {
	h := sha256.Sum256([]byte(raw))
	return hex.EncodeToString(h[:])
}
