package handlers

import (
	"errors"
	"strconv"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	mw "github.com/callme/callme-auth/internal/middleware"
	"github.com/callme/callme-auth/internal/repository"
	"github.com/callme/callme-auth/internal/services"
	"github.com/callme/callme-auth/internal/utils"
)

// UserHandler handles user management endpoints.
type UserHandler struct {
	authSvc  *services.AuthService
	userRepo *repository.UserRepository
	roleRepo *repository.RoleRepository
}

// NewUserHandler creates a new UserHandler.
func NewUserHandler(authSvc *services.AuthService, userRepo *repository.UserRepository, roleRepo *repository.RoleRepository) *UserHandler {
	return &UserHandler{authSvc: authSvc, userRepo: userRepo, roleRepo: roleRepo}
}

// Me returns the currently authenticated user (GET /auth/me).
func (h *UserHandler) Me(c *gin.Context) {
	userID, ok := mw.GetUserID(c)
	if !ok {
		utils.Unauthorized(c, "not authenticated")
		return
	}

	user, err := h.authSvc.GetUserByID(c.Request.Context(), userID)
	if err != nil {
		utils.InternalError(c, "failed to fetch user")
		return
	}

	utils.Success(c, "", user)
}

// UpdateMe updates the current user's profile (PUT /auth/me).
func (h *UserHandler) UpdateMe(c *gin.Context) {
	userID, ok := mw.GetUserID(c)
	if !ok {
		utils.Unauthorized(c, "not authenticated")
		return
	}

	var req services.UpdateProfileRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	user, err := h.authSvc.UpdateProfile(c.Request.Context(), userID, req)
	if err != nil {
		utils.InternalError(c, "update failed")
		return
	}

	utils.Success(c, "Profile updated", user)
}

// ChangePassword changes the current user's password (PUT /auth/me/password).
func (h *UserHandler) ChangePassword(c *gin.Context) {
	userID, ok := mw.GetUserID(c)
	if !ok {
		utils.Unauthorized(c, "not authenticated")
		return
	}

	var req services.ChangePasswordRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	if err := h.authSvc.ChangePassword(c.Request.Context(), userID, req); err != nil {
		if errors.Is(err, services.ErrInvalidCredentials) {
			utils.BadRequest(c, "current password is incorrect")
			return
		}
		utils.InternalError(c, "password change failed")
		return
	}

	utils.Success(c, "Password changed successfully", nil)
}

// ListUsers returns a paginated list of users (GET /auth/users).
func (h *UserHandler) ListUsers(c *gin.Context) {
	page, _ := strconv.Atoi(c.DefaultQuery("page", "1"))
	perPage, _ := strconv.Atoi(c.DefaultQuery("per_page", "20"))
	if page < 1 {
		page = 1
	}
	if perPage < 1 || perPage > 100 {
		perPage = 20
	}

	role := c.Query("role")
	status := c.Query("status")

	users, total, err := h.userRepo.List(c.Request.Context(), page, perPage, role, status)
	if err != nil {
		utils.InternalError(c, "failed to list users")
		return
	}

	// Convert to DTOs
	dtos := make([]services.UserDTO, 0, len(users))
	for _, u := range users {
		roles, _ := h.roleRepo.GetUserRoles(c.Request.Context(), u.ID)
		perms, _ := h.roleRepo.GetUserPermissions(c.Request.Context(), u.ID)
		dtos = append(dtos, services.UserDTO{
			ID:            u.ID,
			Name:          u.Name,
			Email:         u.Email,
			Phone:         u.Phone,
			AvatarURL:     u.AvatarURL,
			EmailVerified: u.IsEmailVerified(),
			Roles:         roles,
			Permissions:   perms,
			CreatedAt:     u.CreatedAt,
		})
	}

	totalPages := (int64(total) + int64(perPage) - 1) / int64(perPage)

	utils.SuccessWithMeta(c, "", dtos, &utils.Meta{
		Page:      page,
		PerPage:   perPage,
		Total:     int64(total),
		TotalPage: totalPages,
	})
}

// GetUser returns a single user by ID (GET /auth/users/:id).
func (h *UserHandler) GetUser(c *gin.Context) {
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

// UpdateUser updates a user by ID (PUT /auth/users/:id).
func (h *UserHandler) UpdateUser(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid user ID")
		return
	}

	var req services.UpdateProfileRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	user, err := h.authSvc.UpdateProfile(c.Request.Context(), id, req)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "user not found")
			return
		}
		utils.InternalError(c, "update failed")
		return
	}

	utils.Success(c, "User updated", user)
}

// DeleteUser soft-deletes a user (DELETE /auth/users/:id).
func (h *UserHandler) DeleteUser(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid user ID")
		return
	}

	if err := h.userRepo.SoftDelete(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "user not found")
			return
		}
		utils.InternalError(c, "delete failed")
		return
	}

	utils.Success(c, "User deleted", nil)
}

// AssignRoles assigns roles to a user (PUT /auth/users/:id/roles).
func (h *UserHandler) AssignRoles(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid user ID")
		return
	}

	var req struct {
		RoleIDs []string `json:"role_ids" binding:"required"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	roleUUIDs := make([]uuid.UUID, 0, len(req.RoleIDs))
	for _, rid := range req.RoleIDs {
		uid, parseErr := uuid.Parse(rid)
		if parseErr != nil {
			utils.BadRequest(c, "invalid role ID: "+rid)
			return
		}
		roleUUIDs = append(roleUUIDs, uid)
	}

	if err := h.roleRepo.SetUserRoles(c.Request.Context(), id, roleUUIDs); err != nil {
		utils.InternalError(c, "failed to assign roles")
		return
	}

	utils.Success(c, "Roles assigned", nil)
}

// UpdateUserStatusRequest defines the request body for status update.
type UpdateUserStatusRequest struct {
	Status string `json:"status" binding:"required,oneof=active inactive suspended pending"`
}

// UpdateUserStatus changes a user's status (PUT /auth/users/:id/status).
func (h *UserHandler) UpdateUserStatus(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid user ID")
		return
	}

	var req UpdateUserStatusRequest
	if !utils.BindAndValidate(c, &req) {
		return
	}

	if err := h.userRepo.UpdateStatus(c.Request.Context(), id, req.Status); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "user not found")
			return
		}
		utils.InternalError(c, "status update failed")
		return
	}

	utils.Success(c, "User status updated", nil)
}
