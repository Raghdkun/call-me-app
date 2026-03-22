package models

import (
	"time"

	"github.com/google/uuid"
)

// User represents a user in the auth system.
type User struct {
	ID                 uuid.UUID  `json:"id"`
	Name               string     `json:"name"`
	Email              string     `json:"email"`
	Phone              *string    `json:"phone,omitempty"`
	PasswordHash       string     `json:"-"`
	AvatarURL          *string    `json:"avatar_url,omitempty"`
	Status             string     `json:"status"`
	EmailVerifiedAt    *time.Time `json:"email_verified_at,omitempty"`
	LastLoginAt        *time.Time `json:"last_login_at,omitempty"`
	LastLoginIP        *string    `json:"last_login_ip,omitempty"`
	FailedLoginAttempts int       `json:"-"`
	LockedUntil        *time.Time `json:"-"`
	CreatedAt          time.Time  `json:"created_at"`
	UpdatedAt          time.Time  `json:"updated_at"`
	DeletedAt          *time.Time `json:"-"`
}

// UserWithRoles extends User with roles and permissions.
type UserWithRoles struct {
	User
	Roles       []string `json:"roles"`
	Permissions []string `json:"permissions"`
}

// IsActive checks if the user account is active.
func (u *User) IsActive() bool {
	return u.Status == "active" && u.DeletedAt == nil
}

// IsLocked checks if the user account is locked due to failed login attempts.
func (u *User) IsLocked() bool {
	return u.LockedUntil != nil && u.LockedUntil.After(time.Now())
}

// IsEmailVerified checks if the user's email has been verified.
func (u *User) IsEmailVerified() bool {
	return u.EmailVerifiedAt != nil
}
