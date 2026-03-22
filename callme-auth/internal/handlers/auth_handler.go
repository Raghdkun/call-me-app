package handlers

import (
	"errors"
	"time"

	"github.com/gin-gonic/gin"

	mw "github.com/callme/callme-auth/internal/middleware"
	"github.com/callme/callme-auth/internal/services"
	"github.com/callme/callme-auth/internal/utils"
)

// AuthHandler handles authentication endpoints.
type AuthHandler struct {
	authSvc *services.AuthService
}

// NewAuthHandler creates a new AuthHandler.
func NewAuthHandler(authSvc *services.AuthService) *AuthHandler {
	return &AuthHandler{authSvc: authSvc}
}

// Register handles POST /auth/register.
func (h *AuthHandler) Register(c *gin.Context) {
	var req services.RegisterRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	user, err := h.authSvc.Register(c.Request.Context(), req)
	if err != nil {
		if errors.Is(err, services.ErrEmailTaken) {
			utils.BadRequest(c, "email already taken")
			return
		}
		utils.InternalError(c, "registration failed")
		return
	}

	utils.Created(c, "Registration successful. Please verify your email.", user)
}

// Login handles POST /auth/login.
func (h *AuthHandler) Login(c *gin.Context) {
	var req services.LoginRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	ip := c.ClientIP()
	userAgent := c.GetHeader("User-Agent")

	resp, err := h.authSvc.Login(c.Request.Context(), req, ip, userAgent)
	if err != nil {
		switch {
		case errors.Is(err, services.ErrInvalidCredentials):
			utils.Unauthorized(c, "invalid email or password")
		case errors.Is(err, services.ErrAccountLocked):
			utils.Unauthorized(c, "account locked due to too many failed login attempts")
		case errors.Is(err, services.ErrAccountInactive):
			utils.Forbidden(c, "account is not active")
		default:
			utils.InternalError(c, "login failed")
		}
		return
	}

	// Set refresh token in httpOnly cookie
	c.SetCookie(
		"refresh_token",
		resp.RefreshToken,
		int(30*24*time.Hour/time.Second), // 30 days
		"/auth",
		"",    // domain — let browser infer
		true,  // secure
		true,  // httpOnly
	)
	c.SetSameSite(3) // SameSite=Strict

	utils.Success(c, "Login successful", resp)
}

// Refresh handles POST /auth/refresh.
func (h *AuthHandler) Refresh(c *gin.Context) {
	// Try cookie first, then request body
	rawToken, err := c.Cookie("refresh_token")
	if err != nil || rawToken == "" {
		var req services.RefreshRequest
		if !utils.BindAndValidate(c, &req) {
			return
		}
		rawToken = req.RefreshToken
	}

	ip := c.ClientIP()
	userAgent := c.GetHeader("User-Agent")

	resp, authErr := h.authSvc.Refresh(c.Request.Context(), rawToken, ip, userAgent)
	if authErr != nil {
		if errors.Is(authErr, services.ErrInvalidRefreshToken) {
			// Clear the cookie
			c.SetCookie("refresh_token", "", -1, "/auth", "", true, true)
			utils.Unauthorized(c, "invalid or expired refresh token")
			return
		}
		if errors.Is(authErr, services.ErrAccountInactive) {
			utils.Forbidden(c, "account is not active")
			return
		}
		utils.InternalError(c, "token refresh failed")
		return
	}

	// Set new refresh token cookie
	c.SetCookie(
		"refresh_token",
		resp.RefreshToken,
		int(30*24*time.Hour/time.Second),
		"/auth",
		"",
		true,
		true,
	)
	c.SetSameSite(3)

	utils.Success(c, "Token refreshed", resp)
}

// Logout handles POST /auth/logout.
func (h *AuthHandler) Logout(c *gin.Context) {
	userID, ok := mw.GetUserID(c)
	if !ok {
		utils.Unauthorized(c, "not authenticated")
		return
	}

	claims, ok := mw.GetClaims(c)
	if !ok {
		utils.Unauthorized(c, "invalid claims")
		return
	}

	ip := c.ClientIP()
	userAgent := c.GetHeader("User-Agent")

	exp := claims.ExpiresAt.Time
	_ = h.authSvc.Logout(c.Request.Context(), userID, claims.ID, exp, ip, userAgent)

	// Clear the refresh token cookie
	c.SetCookie("refresh_token", "", -1, "/auth", "", true, true)

	utils.Success(c, "Logged out successfully", nil)
}

// ForgotPassword handles POST /auth/forgot-password.
func (h *AuthHandler) ForgotPassword(c *gin.Context) {
	var req services.ForgotPasswordRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	// Always return success to prevent email enumeration
	_ = h.authSvc.ForgotPassword(c.Request.Context(), req.Email)
	utils.Success(c, "If an account exists with this email, a reset link has been sent.", nil)
}

// ResetPassword handles POST /auth/reset-password.
func (h *AuthHandler) ResetPassword(c *gin.Context) {
	var req services.ResetPasswordRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	if err := h.authSvc.ResetPassword(c.Request.Context(), req); err != nil {
		if errors.Is(err, services.ErrInvalidResetToken) {
			utils.BadRequest(c, "invalid or expired reset token")
			return
		}
		utils.InternalError(c, "password reset failed")
		return
	}

	utils.Success(c, "Password has been reset successfully", nil)
}

// VerifyEmail handles POST /auth/verify-email.
func (h *AuthHandler) VerifyEmail(c *gin.Context) {
	var req services.VerifyEmailRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	if err := h.authSvc.VerifyEmail(c.Request.Context(), req.Token); err != nil {
		if errors.Is(err, services.ErrInvalidVerificationToken) {
			utils.BadRequest(c, "invalid or expired verification token")
			return
		}
		utils.InternalError(c, "email verification failed")
		return
	}

	utils.Success(c, "Email verified successfully", nil)
}

// ResendVerification handles POST /auth/resend-verification.
func (h *AuthHandler) ResendVerification(c *gin.Context) {
	userID, ok := mw.GetUserID(c)
	if !ok {
		utils.Unauthorized(c, "not authenticated")
		return
	}

	if err := h.authSvc.ResendVerification(c.Request.Context(), userID); err != nil {
		if errors.Is(err, services.ErrEmailAlreadyVerified) {
			utils.BadRequest(c, "email already verified")
			return
		}
		utils.InternalError(c, "failed to resend verification")
		return
	}

	utils.Success(c, "Verification email sent", nil)
}
