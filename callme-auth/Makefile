.PHONY: build run test lint migrate-up migrate-down docker-build docker-run clean

APP_NAME := callme-auth
BUILD_DIR := ./tmp
MAIN := ./cmd/server
MIGRATE := migrate
DB_DSN ?= postgres://callme_auth:secret@localhost:5433/callme_auth?sslmode=disable
MIGRATIONS_DIR := file://migrations

# ── Build ───────────────────────────────────────────────
build:
	@echo "Building $(APP_NAME)..."
	CGO_ENABLED=0 go build -ldflags="-s -w" -o $(BUILD_DIR)/$(APP_NAME) $(MAIN)

run: build
	@echo "Running $(APP_NAME)..."
	$(BUILD_DIR)/$(APP_NAME)

dev:
	@echo "Starting dev mode with air..."
	air -c .air.toml

# ── Test ────────────────────────────────────────────────
test:
	go test -v -race -cover ./...

test-coverage:
	go test -coverprofile=coverage.out ./...
	go tool cover -html=coverage.out -o coverage.html
	@echo "Coverage report: coverage.html"

# ── Lint ────────────────────────────────────────────────
lint:
	golangci-lint run ./...

# ── Database Migrations ─────────────────────────────────
migrate-up:
	$(MIGRATE) -path migrations -database "$(DB_DSN)" up

migrate-down:
	$(MIGRATE) -path migrations -database "$(DB_DSN)" down 1

migrate-create:
	@read -p "Migration name: " name; \
	$(MIGRATE) create -ext sql -dir migrations -seq $$name

migrate-force:
	@read -p "Version to force: " version; \
	$(MIGRATE) -path migrations -database "$(DB_DSN)" force $$version

# ── Docker ──────────────────────────────────────────────
docker-build:
	docker build --target production -t $(APP_NAME):latest .

docker-run:
	docker run --rm -p 8000:8000 --env-file .env $(APP_NAME):latest

# ── Clean ───────────────────────────────────────────────
clean:
	rm -rf $(BUILD_DIR) coverage.out coverage.html
