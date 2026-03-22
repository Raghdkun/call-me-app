package services

import (
	"context"
	"errors"
	"fmt"
	"time"

	"github.com/google/uuid"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/models"
	"github.com/callme/callme-auth/internal/repository"
	"github.com/callme/callme-auth/internal/utils"
)

// AuthService orchestrates authentication business logic.
type AuthService struct {
	userRepo  *repository.UserRepository
	roleRepo  *repository.RoleRepository
	tokenRepo *repository.TokenRepository
	tokenSvc  *TokenService
	natsSvc   *NATSService
	emailSvc  *EmailService
}

// NewAuthService wires up the auth service with its dependencies.
func NewAuthService(
	userRepo *repository.UserRepository,
	roleRepo *repository.RoleRepository,
	tokenRepo *repository.TokenRepository,
	tokenSvc *TokenService,
	natsSvc *NATSService,
	emailSvc *EmailService,
) *AuthService {
	return &AuthService{
		userRepo:  userRepo,
		roleRepo:  roleRepo,
		tokenRepo: tokenRepo,
		tokenSvc:  tokenSvc,
		natsSvc:   natsSvc,
		emailSvc:  emailSvc,
	}
}

// ---- Request / Response DTOs ----

// RegisterRequest is the payload for POST /auth/register.
type RegisterRequest struct {
	Name                 string `json:"name" binding:"required,min=2,max=255"`
	Email                string `json:"email" binding:"required,email"`
	Password             string `json:"password" binding:"required,min=8,max=128"`
	PasswordConfirmation string `json:"password_confirmation" binding:"required,eqfield=Password"`
	Phone                string `json:"phone" binding:"omitempty,e164"`
}

// LoginRequest is the payload for POST /auth/login.
type LoginRequest struct {
	Email      string `json:"email" binding:"required,email"`
	Password   string `json:"password" binding:"required"`
	DeviceName string `json:"device_name" binding:"omitempty,max=100"`
	AppID      string `json:"app_id" binding:"omitempty,max=50"`
}

// RefreshRequest carries the raw refresh token.
type RefreshRequest struct {
	RefreshToken string `json:"refresh_token" binding:"required"`
}

// ForgotPasswordRequest is the payload for POST /auth/forgot-password.
type ForgotPasswordRequest struct {
	Email string `json:"email" binding:"required,email"`
}

// ResetPasswordRequest is the payload for POST /auth/reset-password.
type ResetPasswordRequest struct {
	Token                string `json:"token" binding:"required"`
	Password             string `json:"password" binding:"required,min=8,max=128"`
	PasswordConfirmation string `json:"password_confirmation" binding:"required,eqfield=Password"`
}

// VerifyEmailRequest is the payload for POST /auth/verify-email.
type VerifyEmailRequest struct {
	Token string `json:"token" binding:"required"`
}

// ChangePasswordRequest is the payload for PUT /auth/me/password.
type ChangePasswordRequest struct {
	CurrentPassword      string `json:"current_password" binding:"required"`
	Password             string `json:"password" binding:"required,min=8,max=128"`
	PasswordConfirmation string `json:"password_confirmation" binding:"required,eqfield=Password"`
}

// UpdateProfileRequest is the payload for PUT /auth/me.
type UpdateProfileRequest struct {
	Name  string `json:"name" binding:"omitempty,min=2,max=255"`
	Phone string `json:"phone" binding:"omitempty,e164"`
}

// AuthResponse is returned after successful login/refresh.
type AuthResponse struct {
	User         UserDTO `json:"user"`
	AccessToken  string  `json:"access_token"`
	RefreshToken string  `json:"refresh_token"`
	TokenType    string  `json:"token_type"`
	ExpiresIn    int64   `json:"expires_in"`
}

// UserDTO is the public representation of a user.
type UserDTO struct {
	ID            uuid.UUID  `json:"id"`
	Name          string     `json:"name"`
	Email         string     `json:"email"`
	Phone         *string    `json:"phone,omitempty"`
	AvatarURL     *string    `json:"avatar_url,omitempty"`
	EmailVerified bool       `json:"email_verified"`
	Roles         []string   `json:"roles"`
	Permissions   []string   `json:"permissions"`
	CreatedAt     time.Time  `json:"created_at"`
}

// ---- Business Logic ----

// Register creates a new user, assigns the customer role, and sends a verification email.
func (s *AuthService) Register(ctx context.Context, req RegisterRequest) (*UserDTO, error) {
	// Hash password
	hash, err := utils.HashPassword(req.Password)
	if err != nil {
		return nil, fmt.Errorf("hash password: %w", err)
	}

	user := &models.User{
		Name:         req.Name,
		Email:        req.Email,
		PasswordHash: hash,
		Phone:        nilIfEmpty(req.Phone),
		Status:       "active",
	}

	// Create user
	if err := s.userRepo.Create(ctx, user); err != nil {
		if errors.Is(err, repository.ErrDuplicateEmail) {
			return nil, ErrEmailTaken
		}
		return nil, fmt.Errorf("create user: %w", err)
	}

	// Assign default "customer" role
	customerRole, err := s.roleRepo.GetByName(ctx, "customer")
	if err == nil {
		_ = s.roleRepo.AssignRoleToUser(ctx, user.ID, customerRole.ID)
	}

	// Generate email verification token
	rawToken, err := utils.GenerateRandomToken(32)
	if err == nil {
		ev := &models.EmailVerification{
			UserID:    user.ID,
			TokenHash: utils.HashToken(rawToken),
			ExpiresAt: time.Now().UTC().Add(24 * time.Hour),
		}
		if err := s.tokenRepo.CreateEmailVerification(ctx, ev); err == nil {
			go func() {
				if emailErr := s.emailSvc.SendVerificationEmail(user.Email, user.Name, rawToken); emailErr != nil {
					log.Warn().Err(emailErr).Str("email", user.Email).Msg("send verification email failed")
				}
			}()
		}
	}

	// Publish NATS event
	go func() {
		_ = s.natsSvc.Publish(context.Background(), SubjectUserRegistered, map[string]interface{}{
			"user_id": user.ID,
			"email":   user.Email,
			"name":    user.Name,
		})
	}()

	// Audit log
	s.logAction(ctx, user.ID, "register", "", "")

	return &UserDTO{
		ID:            user.ID,
		Name:          user.Name,
		Email:         user.Email,
		Phone:         user.Phone,
		EmailVerified: false,
		Roles:         []string{"customer"},
		Permissions:   []string{},
		CreatedAt:     user.CreatedAt,
	}, nil
}

// Login authenticates a user and returns JWT + refresh token.
func (s *AuthService) Login(ctx context.Context, req LoginRequest, ip, userAgent string) (*AuthResponse, error) {
	user, err := s.userRepo.GetByEmail(ctx, req.Email)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, ErrInvalidCredentials
		}
		return nil, err
	}

	// Check locked
	if user.IsLocked() {
		s.logAction(ctx, user.ID, "login_locked", ip, userAgent)
		return nil, ErrAccountLocked
	}

	// Check active
	if !user.IsActive() {
		return nil, ErrAccountInactive
	}

	// Verify password
	if !utils.CheckPassword(req.Password, user.PasswordHash) {
		_ = s.userRepo.IncrementFailedLogins(ctx, user.ID)
		s.logAction(ctx, user.ID, "login_failed", ip, userAgent)
		return nil, ErrInvalidCredentials
	}

	// Reset failed login attempts, update last login
	_ = s.userRepo.UpdateLoginInfo(ctx, user.ID, ip)

	// Fetch roles & permissions
	roles, _ := s.roleRepo.GetUserRoles(ctx, user.ID)
	permissions, _ := s.roleRepo.GetUserPermissions(ctx, user.ID)

	// Generate access token
	accessToken, _, err := s.tokenSvc.GenerateAccessToken(user.ID, user.Name, user.Email, roles, permissions)
	if err != nil {
		return nil, fmt.Errorf("generate access token: %w", err)
	}

	// Generate refresh token
	rawRefresh, err := utils.GenerateRandomToken(32)
	if err != nil {
		return nil, fmt.Errorf("generate refresh token: %w", err)
	}

	deviceName := req.DeviceName
	if deviceName == "" {
		deviceName = "unknown"
	}

	rt := &models.RefreshToken{
		UserID:     user.ID,
		TokenHash:  utils.HashToken(rawRefresh),
		DeviceName: &deviceName,
		IPAddress:  &ip,
		ExpiresAt:  time.Now().UTC().Add(s.tokenSvc.RefreshTokenTTL()),
	}
	if err := s.tokenRepo.CreateRefreshToken(ctx, rt); err != nil {
		return nil, fmt.Errorf("store refresh token: %w", err)
	}

	s.logAction(ctx, user.ID, "login", ip, userAgent)

	return &AuthResponse{
		User: UserDTO{
			ID:            user.ID,
			Name:          user.Name,
			Email:         user.Email,
			Phone:         user.Phone,
			AvatarURL:     user.AvatarURL,
			EmailVerified: user.IsEmailVerified(),
			Roles:         roles,
			Permissions:   permissions,
			CreatedAt:     user.CreatedAt,
		},
		AccessToken:  accessToken,
		RefreshToken: rawRefresh,
		TokenType:    "Bearer",
		ExpiresIn:    s.tokenSvc.AccessTokenTTLSeconds(),
	}, nil
}

// Refresh rotates the refresh token and issues a new access token.
func (s *AuthService) Refresh(ctx context.Context, rawRefreshToken, ip, userAgent string) (*AuthResponse, error) {
	// Look up existing refresh token
	rt, err := s.tokenRepo.GetRefreshTokenByHash(ctx, rawRefreshToken)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return nil, ErrInvalidRefreshToken
		}
		return nil, err
	}

	// Validate
	if !rt.IsValid() {
		// Possible token reuse — revoke entire family for safety
		_ = s.tokenRepo.RevokeAllUserRefreshTokens(ctx, rt.UserID)
		log.Warn().Str("user_id", rt.UserID.String()).Msg("refresh token reuse detected, revoked all tokens")
		return nil, ErrInvalidRefreshToken
	}

	// Revoke old token (rotation)
	_ = s.tokenRepo.RevokeRefreshToken(ctx, rt.ID)

	// Fetch user
	user, err := s.userRepo.GetByID(ctx, rt.UserID)
	if err != nil {
		return nil, fmt.Errorf("fetch user for refresh: %w", err)
	}
	if !user.IsActive() {
		return nil, ErrAccountInactive
	}

	roles, _ := s.roleRepo.GetUserRoles(ctx, user.ID)
	permissions, _ := s.roleRepo.GetUserPermissions(ctx, user.ID)

	accessToken, _, err := s.tokenSvc.GenerateAccessToken(user.ID, user.Name, user.Email, roles, permissions)
	if err != nil {
		return nil, fmt.Errorf("generate access token: %w", err)
	}

	// Issue new refresh token
	newRaw, err := utils.GenerateRandomToken(32)
	if err != nil {
		return nil, err
	}
	deviceName := "unknown"
	if rt.DeviceName != nil {
		deviceName = *rt.DeviceName
	}
	newRT := &models.RefreshToken{
		UserID:     user.ID,
		TokenHash:  utils.HashToken(newRaw),
		DeviceName: &deviceName,
		IPAddress:  &ip,
		ExpiresAt:  time.Now().UTC().Add(s.tokenSvc.RefreshTokenTTL()),
	}
	if err := s.tokenRepo.CreateRefreshToken(ctx, newRT); err != nil {
		return nil, fmt.Errorf("store refresh token: %w", err)
	}

	s.logAction(ctx, user.ID, "token_refresh", ip, userAgent)

	return &AuthResponse{
		User: UserDTO{
			ID:            user.ID,
			Name:          user.Name,
			Email:         user.Email,
			Phone:         user.Phone,
			AvatarURL:     user.AvatarURL,
			EmailVerified: user.IsEmailVerified(),
			Roles:         roles,
			Permissions:   permissions,
			CreatedAt:     user.CreatedAt,
		},
		AccessToken:  accessToken,
		RefreshToken: newRaw,
		TokenType:    "Bearer",
		ExpiresIn:    s.tokenSvc.AccessTokenTTLSeconds(),
	}, nil
}

// Logout revokes the refresh token and blacklists the current access token JTI.
func (s *AuthService) Logout(ctx context.Context, userID uuid.UUID, jti string, exp time.Time, ip, userAgent string) error {
	// Blacklist access token JTI in Redis
	if err := s.tokenSvc.BlacklistToken(ctx, jti, exp); err != nil {
		log.Warn().Err(err).Msg("blacklist access token failed")
	}
	// Revoke all refresh tokens for the user
	_ = s.tokenRepo.RevokeAllUserRefreshTokens(ctx, userID)

	s.logAction(ctx, userID, "logout", ip, userAgent)
	return nil
}

// ForgotPassword generates and sends a password-reset email.
func (s *AuthService) ForgotPassword(ctx context.Context, email string) error {
	user, err := s.userRepo.GetByEmail(ctx, email)
	if err != nil {
		// Don't reveal whether email exists
		return nil
	}

	// Invalidate any existing reset tokens
	_ = s.tokenRepo.InvalidateUserPasswordResets(ctx, user.ID)

	rawToken, err := utils.GenerateRandomToken(32)
	if err != nil {
		return err
	}

	pr := &models.PasswordReset{
		UserID:    user.ID,
		TokenHash: utils.HashToken(rawToken),
		ExpiresAt: time.Now().UTC().Add(1 * time.Hour),
	}
	if err := s.tokenRepo.CreatePasswordReset(ctx, pr); err != nil {
		return err
	}

	go func() {
		if emailErr := s.emailSvc.SendPasswordResetEmail(user.Email, user.Name, rawToken); emailErr != nil {
			log.Warn().Err(emailErr).Msg("send password reset email failed")
		}
	}()

	s.logAction(ctx, user.ID, "forgot_password", "", "")
	return nil
}

// ResetPassword validates the token and sets a new password.
func (s *AuthService) ResetPassword(ctx context.Context, req ResetPasswordRequest) error {
	pr, err := s.tokenRepo.GetValidPasswordReset(ctx, req.Token)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return ErrInvalidResetToken
		}
		return err
	}

	hash, err := utils.HashPassword(req.Password)
	if err != nil {
		return err
	}

	if err := s.userRepo.UpdatePassword(ctx, pr.UserID, hash); err != nil {
		return err
	}

	_ = s.tokenRepo.MarkPasswordResetUsed(ctx, pr.ID)
	// Revoke all refresh tokens so user must re-login
	_ = s.tokenRepo.RevokeAllUserRefreshTokens(ctx, pr.UserID)

	s.logAction(ctx, pr.UserID, "password_reset", "", "")

	go func() {
		_ = s.natsSvc.Publish(context.Background(), SubjectPasswordChanged, map[string]interface{}{
			"user_id": pr.UserID,
		})
	}()

	return nil
}

// VerifyEmail confirms a user's email address.
func (s *AuthService) VerifyEmail(ctx context.Context, token string) error {
	ev, err := s.tokenRepo.GetValidEmailVerification(ctx, token)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			return ErrInvalidVerificationToken
		}
		return err
	}

	if err := s.userRepo.SetEmailVerified(ctx, ev.UserID); err != nil {
		return err
	}
	_ = s.tokenRepo.MarkEmailVerified(ctx, ev.ID)

	s.logAction(ctx, ev.UserID, "email_verified", "", "")
	return nil
}

// ResendVerification resends an email verification link.
func (s *AuthService) ResendVerification(ctx context.Context, userID uuid.UUID) error {
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return err
	}
	if user.IsEmailVerified() {
		return ErrEmailAlreadyVerified
	}

	rawToken, err := utils.GenerateRandomToken(32)
	if err != nil {
		return err
	}
	ev := &models.EmailVerification{
		UserID:    user.ID,
		TokenHash: utils.HashToken(rawToken),
		ExpiresAt: time.Now().UTC().Add(24 * time.Hour),
	}
	if err := s.tokenRepo.CreateEmailVerification(ctx, ev); err != nil {
		return err
	}

	go func() {
		if emailErr := s.emailSvc.SendVerificationEmail(user.Email, user.Name, rawToken); emailErr != nil {
			log.Warn().Err(emailErr).Msg("resend verification email failed")
		}
	}()

	return nil
}

// ChangePassword validates the current password and sets a new one.
func (s *AuthService) ChangePassword(ctx context.Context, userID uuid.UUID, req ChangePasswordRequest) error {
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return err
	}

	if !utils.CheckPassword(req.CurrentPassword, user.PasswordHash) {
		return ErrInvalidCredentials
	}

	hash, err := utils.HashPassword(req.Password)
	if err != nil {
		return err
	}

	if err := s.userRepo.UpdatePassword(ctx, userID, hash); err != nil {
		return err
	}

	// Revoke all refresh tokens so other sessions are logged out
	_ = s.tokenRepo.RevokeAllUserRefreshTokens(ctx, userID)

	s.logAction(ctx, userID, "password_changed", "", "")
	return nil
}

// UpdateProfile updates the current user's profile fields.
func (s *AuthService) UpdateProfile(ctx context.Context, userID uuid.UUID, req UpdateProfileRequest) (*UserDTO, error) {
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}

	if req.Name != "" {
		user.Name = req.Name
	}
	if req.Phone != "" {
		user.Phone = &req.Phone
	}

	if err := s.userRepo.Update(ctx, user); err != nil {
		return nil, err
	}

	roles, _ := s.roleRepo.GetUserRoles(ctx, userID)
	permissions, _ := s.roleRepo.GetUserPermissions(ctx, userID)

	go func() {
		_ = s.natsSvc.Publish(context.Background(), SubjectUserUpdated, map[string]interface{}{
			"user_id": user.ID,
			"name":    user.Name,
			"email":   user.Email,
		})
	}()

	return &UserDTO{
		ID:            user.ID,
		Name:          user.Name,
		Email:         user.Email,
		Phone:         user.Phone,
		AvatarURL:     user.AvatarURL,
		EmailVerified: user.IsEmailVerified(),
		Roles:         roles,
		Permissions:   permissions,
		CreatedAt:     user.CreatedAt,
	}, nil
}

// GetUserByID fetches a user DTO by ID (for /auth/me and admin).
func (s *AuthService) GetUserByID(ctx context.Context, userID uuid.UUID) (*UserDTO, error) {
	user, err := s.userRepo.GetByID(ctx, userID)
	if err != nil {
		return nil, err
	}
	roles, _ := s.roleRepo.GetUserRoles(ctx, userID)
	permissions, _ := s.roleRepo.GetUserPermissions(ctx, userID)

	return &UserDTO{
		ID:            user.ID,
		Name:          user.Name,
		Email:         user.Email,
		Phone:         user.Phone,
		AvatarURL:     user.AvatarURL,
		EmailVerified: user.IsEmailVerified(),
		Roles:         roles,
		Permissions:   permissions,
		CreatedAt:     user.CreatedAt,
	}, nil
}

// ---- Helpers ----

func (s *AuthService) logAction(ctx context.Context, userID uuid.UUID, action, ip, userAgent string) {
	uid := userID // copy to take address
	al := &models.AuditLog{
		UserID:    &uid,
		Action:    action,
		IPAddress: nilIfEmpty(ip),
		UserAgent: nilIfEmpty(userAgent),
	}
	if err := s.tokenRepo.CreateAuditLog(ctx, al); err != nil {
		log.Warn().Err(err).Str("action", action).Msg("audit log failed")
	}
}

func nilIfEmpty(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}

// ---- Sentinel Errors ----

var (
	ErrEmailTaken               = errors.New("email already taken")
	ErrInvalidCredentials       = errors.New("invalid email or password")
	ErrAccountLocked            = errors.New("account is locked due to too many failed login attempts")
	ErrAccountInactive          = errors.New("account is not active")
	ErrInvalidRefreshToken      = errors.New("invalid or expired refresh token")
	ErrInvalidResetToken        = errors.New("invalid or expired password reset token")
	ErrInvalidVerificationToken = errors.New("invalid or expired email verification token")
	ErrEmailAlreadyVerified     = errors.New("email already verified")
)
