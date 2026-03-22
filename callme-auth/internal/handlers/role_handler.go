package handlers

import (
	"errors"

	"github.com/gin-gonic/gin"
	"github.com/google/uuid"

	"github.com/callme/callme-auth/internal/models"
	"github.com/callme/callme-auth/internal/repository"
	"github.com/callme/callme-auth/internal/utils"
)

// RoleHandler handles role & permission management endpoints.
type RoleHandler struct {
	roleRepo *repository.RoleRepository
}

// NewRoleHandler creates a new RoleHandler.
func NewRoleHandler(roleRepo *repository.RoleRepository) *RoleHandler {
	return &RoleHandler{roleRepo: roleRepo}
}

// ListRoles returns all roles (GET /auth/roles).
func (h *RoleHandler) ListRoles(c *gin.Context) {
	roles, err := h.roleRepo.GetAll(c.Request.Context())
	if err != nil {
		utils.InternalError(c, "failed to list roles")
		return
	}
	utils.Success(c, "", roles)
}

// CreateRole creates a new role (POST /auth/roles).
func (h *RoleHandler) CreateRole(c *gin.Context) {
	var req struct {
		Name        string `json:"name" binding:"required,min=2,max=50"`
		DisplayName string `json:"display_name" binding:"required,min=2,max=100"`
		Description string `json:"description" binding:"omitempty,max=500"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	role := &models.Role{
		Name:        req.Name,
		DisplayName: req.DisplayName,
		Description: strPointer(req.Description),
		IsSystem:    false,
	}

	if err := h.roleRepo.Create(c.Request.Context(), role); err != nil {
		utils.InternalError(c, "failed to create role")
		return
	}

	utils.Created(c, "Role created", role)
}

// UpdateRole updates a role (PUT /auth/roles/:id).
func (h *RoleHandler) UpdateRole(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid role ID")
		return
	}

	role, err := h.roleRepo.GetByID(c.Request.Context(), id)
	if err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "role not found")
			return
		}
		utils.InternalError(c, "failed to fetch role")
		return
	}

	var req struct {
		DisplayName string `json:"display_name" binding:"omitempty,min=2,max=100"`
		Description string `json:"description" binding:"omitempty,max=500"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	if req.DisplayName != "" {
		role.DisplayName = req.DisplayName
	}
	if req.Description != "" {
		role.Description = strPointer(req.Description)
	}

	if err := h.roleRepo.Update(c.Request.Context(), role); err != nil {
		utils.InternalError(c, "failed to update role")
		return
	}

	utils.Success(c, "Role updated", role)
}

// DeleteRole deletes a non-system role (DELETE /auth/roles/:id).
func (h *RoleHandler) DeleteRole(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid role ID")
		return
	}

	if err := h.roleRepo.Delete(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "role not found or is a system role")
			return
		}
		utils.InternalError(c, "failed to delete role")
		return
	}

	utils.Success(c, "Role deleted", nil)
}

// ListPermissions returns all permissions (GET /auth/permissions).
func (h *RoleHandler) ListPermissions(c *gin.Context) {
	perms, err := h.roleRepo.GetAllPermissions(c.Request.Context())
	if err != nil {
		utils.InternalError(c, "failed to list permissions")
		return
	}
	utils.Success(c, "", perms)
}

// SetRolePermissions sets the permissions for a role (PUT /auth/roles/:id/permissions).
func (h *RoleHandler) SetRolePermissions(c *gin.Context) {
	id, err := uuid.Parse(c.Param("id"))
	if err != nil {
		utils.BadRequest(c, "invalid role ID")
		return
	}

	// Verify role exists
	if _, err := h.roleRepo.GetByID(c.Request.Context(), id); err != nil {
		if errors.Is(err, repository.ErrNotFound) {
			utils.NotFound(c, "role not found")
			return
		}
		utils.InternalError(c, "failed to fetch role")
		return
	}

	var req struct {
		PermissionIDs []string `json:"permission_ids" binding:"required"`
	}
	if !utils.BindAndValidate(c, &req) {
		return
	}

	permUUIDs := make([]uuid.UUID, 0, len(req.PermissionIDs))
	for _, pid := range req.PermissionIDs {
		uid, parseErr := uuid.Parse(pid)
		if parseErr != nil {
			utils.BadRequest(c, "invalid permission ID: "+pid)
			return
		}
		permUUIDs = append(permUUIDs, uid)
	}

	if err := h.roleRepo.SetRolePermissions(c.Request.Context(), id, permUUIDs); err != nil {
		utils.InternalError(c, "failed to set permissions")
		return
	}

	utils.Success(c, "Permissions updated", nil)
}

func strPointer(s string) *string {
	if s == "" {
		return nil
	}
	return &s
}
