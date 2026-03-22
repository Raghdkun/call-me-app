package utils

import (
	"fmt"
	"strings"

	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

// ValidationErrors is a map of field names to their error messages.
type ValidationErrors map[string]string

// FormatValidationErrors converts gin/validator binding errors into a human-readable map.
func FormatValidationErrors(err error) ValidationErrors {
	errs := make(ValidationErrors)
	if ve, ok := err.(validator.ValidationErrors); ok {
		for _, fe := range ve {
			field := toSnakeCase(fe.Field())
			errs[field] = msgForTag(fe)
		}
	} else {
		errs["_"] = err.Error()
	}
	return errs
}

// BindAndValidate binds the request body and returns formatted errors on failure.
// Returns true if the binding succeeded; on failure it writes 422 and returns false.
func BindAndValidate(c *gin.Context, obj interface{}) bool {
	if err := c.ShouldBindJSON(obj); err != nil {
		ValidationError(c, FormatValidationErrors(err))
		return false
	}
	return true
}

// msgForTag converts a validator.FieldError into a descriptive message.
func msgForTag(fe validator.FieldError) string {
	switch fe.Tag() {
	case "required":
		return "This field is required"
	case "email":
		return "Invalid email address"
	case "min":
		return fmt.Sprintf("Must be at least %s characters", fe.Param())
	case "max":
		return fmt.Sprintf("Must be at most %s characters", fe.Param())
	case "oneof":
		return fmt.Sprintf("Must be one of: %s", fe.Param())
	case "uuid":
		return "Must be a valid UUID"
	case "e164":
		return "Must be a valid phone number (E.164)"
	case "url":
		return "Must be a valid URL"
	case "eqfield":
		return fmt.Sprintf("Must match %s", toSnakeCase(fe.Param()))
	default:
		return fmt.Sprintf("Failed on '%s' validation", fe.Tag())
	}
}

// toSnakeCase converts PascalCase/camelCase to snake_case.
func toSnakeCase(s string) string {
	var result strings.Builder
	for i, r := range s {
		if r >= 'A' && r <= 'Z' {
			if i > 0 {
				result.WriteByte('_')
			}
			result.WriteRune(r + ('a' - 'A'))
		} else {
			result.WriteRune(r)
		}
	}
	return result.String()
}
