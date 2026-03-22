# Call Me — Auth Service

> Centralized authentication microservice built with Go.

## Setup

This project will be initialized by the AI agent during **Phase 1** of the implementation.

```bash
# Initialize Go module
go mod init github.com/callme/callme-auth
```

## Documentation

See [docs/02-AUTH-SERVICE.md](../docs/02-AUTH-SERVICE.md) for full specification.

## Tech Stack

- Go 1.22+
- Chi (HTTP router)
- pgx (PostgreSQL driver)
- golang-jwt/jwt (JWT RS256)
- bcrypt (password hashing)
- slog (structured logging)
