package handlers

import (
	"errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/callme/callme-auth/internal/repository"
	"github.com/callme/callme-auth/internal/services"
	"github.com/callme/callme-auth/internal/utils"
)

// InternalHandler handles service-to-service endpoints (protected by X-Service-Key).
type InternalHandler struct {
	tokenSvc *services.TokenService
	authSvc  *services.AuthService
	userRepo *repository.UserRepository
	roleRepo *repository.RoleRepository
}

// NewInternalHandler creates a new InternalHandler.
func NewInternalHandler(tokenSvc *services.TokenService, authSvc *services.AuthService, userRepo *repository.UserRepository, roleRepo *repository.RoleRepository) *InternalHandler {
	return &InternalHandler{tokenSvc: tokenSvc, authSvc: authSvc, userRepo: userRepo, roleRepo: roleRepo}
}

// ValidateToken validates a JWT and returns the claims (POST /internal/validate-token).
func (h *InternalHandler) ValidateToken(c *gin.Context) {
	var req struct {
		Token string `json:"token" binding:"required"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	claims, err := h.tokenSvc.ValidateAccessToken(req.Token)
	if err != nil {
		utils.Unauthorized(c, "invalid token")
		return
	}

	utils.Success(c, "token valid", gin.H{
		"sub":         claims.Subject,
		"name":        claims.Name,
		"email":       claims.Email,
		"roles":       claims.Roles,
		"permissions": claims.Permissions,
		"exp":         claims.ExpiresAt,
	})
}

// GetUser returns a user by ID (GET /internal/users/:id).
func (h *InternalHandler) GetUser(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid user ID")
		return
	}

	user, err := h.authSvc.GetUserByID(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "user not found")
			return
		}
		utils.InternalError(c, "failed to fetch user")
		return
	}

	utils.Success(c, "", user)
}

// BatchGetUsers returns multiple users by IDs (POST /internal/users/batch).
func (h *InternalHandler) BatchGetUsers(c *gin.Context) {
	var req struct {
		IDs []string `json:"ids" binding:"required"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	users := make([]services.UserDTO, 0, len(req.IDs))
	for _, idStr := range req.IDs {
		id, parseErr := uuid.Parse(idStr)
		if parseErr != nil {
			continue
		}
		user, err := h.authSvc.GetUserByID(c.Request.Context(), id)
		if err != nil {
			continue
		}
		users = append(users, *user)
	}

	utils.Success(c, "", users)
}
