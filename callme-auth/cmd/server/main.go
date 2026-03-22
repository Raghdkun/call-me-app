package main

import (
	"context"
	"fmt"
	"net/http"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/gin-gonic/gin"
	"github.com/rs/zerolog"
	"github.com/rs/zerolog/log"

	"github.com/callme/callme-auth/internal/config"
	"github.com/callme/callme-auth/internal/database"
	"github.com/callme/callme-auth/internal/handlers"
	"github.com/callme/callme-auth/internal/middleware"
	"github.com/callme/callme-auth/internal/repository"
	"github.com/callme/callme-auth/internal/services"
)

func main() {
	// ── Logger ─────────────────────────────────────────────
	zerolog.TimeFieldFormat = zerolog.TimeFormatUnix
	log.Logger = log.Output(zerolog.ConsoleWriter{Out: os.Stdout, TimeFormat: time.RFC3339})

	// ── Config ─────────────────────────────────────────────
	cfg, err := config.Load()
	if err != nil {
		log.Fatal().Err(err).Msg("failed to load config")
	}

	if cfg.App.Env == "production" {
		gin.SetMode(gin.ReleaseMode)
		log.Logger = zerolog.New(os.Stdout).With().Timestamp().Logger()
	}

	log.Info().Str("env", cfg.App.Env).Str("port", cfg.App.Port).Msg("starting callme-auth")

	// ── Database ───────────────────────────────────────────
	pool, err := database.NewPostgres(cfg.DB)
	if err != nil {
		log.Fatal().Err(err).Msg("postgres connection failed")
	}
	defer pool.Close()

	rdb, err := database.NewRedis(cfg.Redis)
	if err != nil {
		log.Fatal().Err(err).Msg("redis connection failed")
	}
	defer rdb.Close()

	// ── Services ───────────────────────────────────────────
	tokenSvc, err := services.NewTokenService(cfg.JWT, rdb)
	if err != nil {
		log.Fatal().Err(err).Msg("token service init failed")
	}

	natsSvc, err := services.NewNATSService(cfg.NATS)
	if err != nil {
		log.Warn().Err(err).Msg("nats connection failed, events will not be published")
		// Create a nil-safe stub so the server can still start
		natsSvc = nil
	}
	if natsSvc != nil {
		defer natsSvc.Close()
	}

	emailSvc := services.NewEmailService(cfg.Mail)

	// ── Repositories ───────────────────────────────────────
	userRepo := repository.NewUserRepository(pool)
	roleRepo := repository.NewRoleRepository(pool)
	tokenRepo := repository.NewTokenRepository(pool)

	// ── Auth Service ───────────────────────────────────────
	authSvc := services.NewAuthService(userRepo, roleRepo, tokenRepo, tokenSvc, natsSvc, emailSvc)

	// ── Handlers ───────────────────────────────────────────
	healthH := handlers.NewHealthHandler(pool, rdb)
	authH := handlers.NewAuthHandler(authSvc)
	userH := handlers.NewUserHandler(authSvc, userRepo, roleRepo)
	roleH := handlers.NewRoleHandler(roleRepo)
	internalH := handlers.NewInternalHandler(tokenSvc, authSvc, userRepo, roleRepo)

	// ── Rate Limiter ───────────────────────────────────────
	rl := middleware.NewRateLimiter(rdb)

	// ── Router ─────────────────────────────────────────────
	r := gin.New()
	r.Use(gin.Recovery())
	r.Use(middleware.RequestLogger())
	r.Use(middleware.CORS(cfg.CORS.Origins))
	r.Use(rl.GlobalLimit())

	// Public endpoints
	r.GET("/health", healthH.Health)
	r.GET("/ready", healthH.Ready)
	r.NoRoute(handlers.NotFound)

	// ── API v1 ─────────────────────────────────────────────
	v1 := r.Group("/api/v1")

	// Auth routes (public)
	auth := v1.Group("/auth")
	{
		auth.POST("/register", middleware.StrictLimit(rdb, 5, time.Minute), authH.Register)
		auth.POST("/login", middleware.StrictLimit(rdb, 10, time.Minute), authH.Login)
		auth.POST("/refresh", middleware.StrictLimit(rdb, 30, time.Minute), authH.Refresh)
		auth.POST("/forgot-password", middleware.StrictLimit(rdb, 3, time.Minute), authH.ForgotPassword)
		auth.POST("/reset-password", middleware.StrictLimit(rdb, 5, time.Minute), authH.ResetPassword)
		auth.POST("/verify-email", middleware.StrictLimit(rdb, 5, time.Minute), authH.VerifyEmail)
	}

	// Auth routes (authenticated)
	authProtected := v1.Group("/auth")
	authProtected.Use(middleware.JWTAuth(tokenSvc))
	{
		authProtected.POST("/logout", authH.Logout)
		authProtected.POST("/resend-verification", middleware.StrictLimit(rdb, 2, time.Minute), authH.ResendVerification)

		// Profile
		authProtected.GET("/me", userH.Me)
		authProtected.PUT("/me", userH.UpdateMe)
		authProtected.PUT("/me/password", userH.ChangePassword)
	}

	// Admin user management
	users := v1.Group("/auth/users")
	users.Use(middleware.JWTAuth(tokenSvc))
	{
		users.GET("", middleware.RequirePermission("users.list"), userH.ListUsers)
		users.GET("/:id", middleware.RequirePermission("users.view"), userH.GetUser)
		users.PUT("/:id", middleware.RequirePermission("users.update"), userH.UpdateUser)
		users.DELETE("/:id", middleware.RequirePermission("users.delete"), userH.DeleteUser)
		users.PUT("/:id/roles", middleware.RequirePermission("roles.assign"), userH.AssignRoles)
		users.PUT("/:id/status", middleware.RequirePermission("users.update"), userH.UpdateUserStatus)
	}

	// Role & permission management
	roles := v1.Group("/auth/roles")
	roles.Use(middleware.JWTAuth(tokenSvc))
	{
		roles.GET("", middleware.RequirePermission("roles.list"), roleH.ListRoles)
		roles.POST("", middleware.RequirePermission("roles.create"), roleH.CreateRole)
		roles.PUT("/:id", middleware.RequirePermission("roles.update"), roleH.UpdateRole)
		roles.DELETE("/:id", middleware.RequirePermission("roles.delete"), roleH.DeleteRole)
		roles.PUT("/:id/permissions", middleware.RequirePermission("roles.update"), roleH.SetRolePermissions)
	}

	// Permissions list
	permissions := v1.Group("/auth/permissions")
	permissions.Use(middleware.JWTAuth(tokenSvc))
	{
		permissions.GET("", middleware.RequirePermission("roles.list"), roleH.ListPermissions)
	}

	// Internal service-to-service endpoints
	internal := v1.Group("/internal")
	internal.Use(middleware.InternalServiceAuth(cfg.Internal.ServiceKey))
	{
		internal.POST("/validate-token", internalH.ValidateToken)
		internal.GET("/users/:id", internalH.GetUser)
		internal.POST("/users/batch", internalH.BatchGetUsers)
	}

	// ── HTTP Server ────────────────────────────────────────
	srv := &http.Server{
		Addr:         fmt.Sprintf(":%s", cfg.App.Port),
		Handler:      r,
		ReadTimeout:  15 * time.Second,
		WriteTimeout: 15 * time.Second,
		IdleTimeout:  60 * time.Second,
	}

	// Start server in goroutine
	go func() {
		log.Info().Str("addr", srv.Addr).Msg("http server listening")
		if err := srv.ListenAndServe(); err != nil && err != http.ErrServerClosed {
			log.Fatal().Err(err).Msg("http server error")
		}
	}()

	// ── Graceful Shutdown ──────────────────────────────────
	quit := make(chan os.Signal, 1)
	signal.Notify(quit, syscall.SIGINT, syscall.SIGTERM)
	sig := <-quit
	log.Info().Str("signal", sig.String()).Msg("shutting down")

	shutdownCtx, cancel := context.WithTimeout(context.Background(), 10*time.Second)
	defer cancel()

	if err := srv.Shutdown(shutdownCtx); err != nil {
		log.Error().Err(err).Msg("server shutdown error")
	}

	log.Info().Msg("callme-auth stopped")
}
