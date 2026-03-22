package middleware

import (
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/callme/callme-auth/internal/services"
	"github.com/callme/callme-auth/internal/utils"
)

const (
	// ContextKeyUserID is the gin context key for the authenticated user UUID.
	ContextKeyUserID = "user_id"
	// ContextKeyClaims is the gin context key for the full JWT claims.
	ContextKeyClaims = "claims"
)

// JWTAuth returns middleware that validates the Bearer token and injects claims into context.
func JWTAuth(tokenSvc *services.TokenService) gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")
		if header == "" {
			utils.Unauthorized(c, "missing authorization header")
			c.Abort()
			return
		}

		parts := strings.SplitN(header, " ", 2)
		if len(parts) != 2 || !strings.EqualFold(parts[0], "bearer") {
			utils.Unauthorized(c, "invalid authorization format")
			c.Abort()
			return
		}

		claims, err := tokenSvc.ValidateAccessToken(parts[1])
		if err != nil {
			utils.Unauthorized(c, "invalid or expired token")
			c.Abort()
			return
		}

		userID, err := uuid.Parse(claims.Subject)
		if err != nil {
			utils.Unauthorized(c, "invalid token subject")
			c.Abort()
			return
		}

		c.Set(ContextKeyUserID, userID)
		c.Set(ContextKeyClaims, claims)
		c.Next()
	}
}

// RequirePermission returns middleware that checks whether the authenticated user has a specific permission.
func RequirePermission(permission string) gin.HandlerFunc {
	return func(c *gin.Context) {
		raw, exists := c.Get(ContextKeyClaims)
		if !exists {
			utils.Forbidden(c, "access denied")
			c.Abort()
			return
		}
		claims, ok := raw.(*services.AccessTokenClaims)
		if !ok {
			utils.Forbidden(c, "access denied")
			c.Abort()
			return
		}

		// super_admin bypasses permission checks
		for _, role := range claims.Roles {
			if role == "super_admin" {
				c.Next()
				return
			}
		}

		for _, p := range claims.Permissions {
			if p == permission {
				c.Next()
				return
			}
		}

		utils.Forbidden(c, "insufficient permissions")
		c.Abort()
	}
}

// RequireRole returns middleware that checks whether the user has at least one of the given roles.
func RequireRole(roles ...string) gin.HandlerFunc {
	allowed := make(map[string]struct{}, len(roles))
	for _, r := range roles {
		allowed[r] = struct{}{}
	}
	return func(c *gin.Context) {
		raw, exists := c.Get(ContextKeyClaims)
		if !exists {
			utils.Forbidden(c, "access denied")
			c.Abort()
			return
		}
		claims, ok := raw.(*services.AccessTokenClaims)
		if !ok {
			utils.Forbidden(c, "access denied")
			c.Abort()
			return
		}
		for _, r := range claims.Roles {
			if _, match := allowed[r]; match {
				c.Next()
				return
			}
		}
		utils.Forbidden(c, "insufficient role")
		c.Abort()
	}
}

// InternalServiceAuth validates the X-Service-Key header for internal endpoints.
func InternalServiceAuth(serviceKey string) gin.HandlerFunc {
	return func(c *gin.Context) {
		key := c.GetHeader("X-Service-Key")
		if key == "" || key != serviceKey {
			utils.Unauthorized(c, "invalid service key")
			c.Abort()
			return
		}
		c.Next()
	}
}

// GetUserID extracts the user UUID from the gin context (set by JWTAuth).
func GetUserID(c *gin.Context) (uuid.UUID, bool) {
	raw, exists := c.Get(ContextKeyUserID)
	if !exists {
		return uuid.Nil, false
	}
	id, ok := raw.(uuid.UUID)
	return id, ok
}

// GetClaims extracts the JWT claims from the gin context.
func GetClaims(c *gin.Context) (*services.AccessTokenClaims, bool) {
	raw, exists := c.Get(ContextKeyClaims)
	if !exists {
		return nil, false
	}
	claims, ok := raw.(*services.AccessTokenClaims)
	return claims, ok
}
