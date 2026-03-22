#!/usr/bin/env bash
# ============================================================================
# deploy.sh — Main deployment script for Call Me e-commerce platform
# Usage: ./deploy.sh [--service <name>] [--skip-migrations] [--rollback] [--dry-run] [--help]
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.prod.yml"
COMPOSE="docker compose -f $COMPOSE_FILE"
LOG_DIR="/var/log/callme"
LOG_FILE="$LOG_DIR/deploy.log"
DIGEST_FILE="$PROJECT_DIR/.deploy-digests"
ROLLBACK_FILE="$PROJECT_DIR/.deploy-rollback-digests"

# All deployable services (order matters for startup)
ALL_SERVICES=(postgres-main postgres-auth redis nats auth-service backend reverb queue-worker scheduler frontend dashboard pos nginx pgadmin portainer)
# Services that have custom-built images (pullable / rollbackable)
IMAGE_SERVICES=(auth-service backend reverb queue-worker scheduler frontend dashboard pos)

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─── Defaults ───────────────────────────────────────────────────────────────
TARGET_SERVICE=""
SKIP_MIGRATIONS=false
ROLLBACK=false
DRY_RUN=false

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()  { echo -e "${BLUE}[$(ts)]${NC} $*" | tee -a "$LOG_FILE" 2>/dev/null || echo -e "${BLUE}[$(ts)]${NC} $*"; }
info() { echo -e "${GREEN}[$(ts)] ✔${NC} $*" | tee -a "$LOG_FILE" 2>/dev/null || echo -e "${GREEN}[$(ts)] ✔${NC} $*"; }
warn() { echo -e "${YELLOW}[$(ts)] ⚠${NC} $*" | tee -a "$LOG_FILE" 2>/dev/null || echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; }
fail() { echo -e "${RED}[$(ts)] ✖${NC} $*" | tee -a "$LOG_FILE" 2>/dev/null || echo -e "${RED}[$(ts)] ✖${NC} $*"; exit 1; }
banner() { echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n" | tee -a "$LOG_FILE" 2>/dev/null || true; }

usage() {
  cat <<EOF
${BOLD}Call Me — Deployment Script${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --service <name>    Deploy only a single service (e.g. backend, frontend)
  --skip-migrations   Skip database migrations
  --rollback          Rollback to previously saved image digests
  --dry-run           Print actions without executing them
  --help              Show this help message

${YELLOW}Examples:${NC}
  $(basename "$0")                         # Full deployment
  $(basename "$0") --service backend       # Deploy backend only
  $(basename "$0") --rollback              # Rollback to previous version
  $(basename "$0") --dry-run               # Preview deployment steps
EOF
  exit 0
}

ensure_log_dir() {
  if [[ ! -d "$LOG_DIR" ]]; then
    sudo mkdir -p "$LOG_DIR" 2>/dev/null || mkdir -p "$LOG_DIR" 2>/dev/null || true
  fi
  touch "$LOG_FILE" 2>/dev/null || true
}

# Save current image digests for rollback
save_digests() {
  banner "Saving current image digests"
  if [[ -f "$DIGEST_FILE" ]]; then
    cp "$DIGEST_FILE" "$ROLLBACK_FILE"
    info "Previous digests saved to $ROLLBACK_FILE"
  fi

  local digests=""
  for svc in "${IMAGE_SERVICES[@]}"; do
    local image
    image=$($COMPOSE images --quiet "$svc" 2>/dev/null || true)
    if [[ -n "$image" ]]; then
      local digest
      digest=$(docker inspect --format='{{index .RepoDigests 0}}' "$image" 2>/dev/null || echo "unknown")
      digests+="${svc}=${digest}"$'\n'
    fi
  done

  if [[ -n "$digests" ]]; then
    echo "$digests" > "$DIGEST_FILE"
    info "Current digests saved to $DIGEST_FILE"
  else
    warn "No running images found — skipping digest save"
  fi
}

# Pull latest images
pull_images() {
  banner "Pulling latest images"
  if [[ -n "$TARGET_SERVICE" ]]; then
    log "Pulling image for $TARGET_SERVICE..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE pull $TARGET_SERVICE"
    else
      $COMPOSE pull "$TARGET_SERVICE" 2>&1 | tee -a "$LOG_FILE"
    fi
  else
    log "Pulling all images..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE pull"
    else
      $COMPOSE pull 2>&1 | tee -a "$LOG_FILE"
    fi
  fi
  info "Image pull complete"
}

# Build images that aren't pulled from registry
build_images() {
  banner "Building images"
  if [[ -n "$TARGET_SERVICE" ]]; then
    log "Building $TARGET_SERVICE..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE build --no-cache $TARGET_SERVICE"
    else
      $COMPOSE build --no-cache "$TARGET_SERVICE" 2>&1 | tee -a "$LOG_FILE"
    fi
  else
    log "Building all services..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE build --no-cache"
    else
      $COMPOSE build --no-cache 2>&1 | tee -a "$LOG_FILE"
    fi
  fi
  info "Build complete"
}

# Run database migrations
run_migrations() {
  if $SKIP_MIGRATIONS; then
    warn "Skipping migrations (--skip-migrations)"
    return
  fi

  banner "Running database migrations"

  # Auth service migrations (Go migrate)
  log "Running auth-service migrations..."
  if $DRY_RUN; then
    log "[DRY-RUN] $COMPOSE run --rm auth-service /app/migrate up"
  else
    $COMPOSE run --rm auth-service /app/migrate up 2>&1 | tee -a "$LOG_FILE" || {
      fail "Auth-service migration failed!"
    }
  fi
  info "Auth-service migrations complete"

  # Backend migrations (Laravel)
  log "Running backend migrations..."
  if $DRY_RUN; then
    log "[DRY-RUN] $COMPOSE run --rm backend php artisan migrate --force"
  else
    $COMPOSE run --rm backend php artisan migrate --force 2>&1 | tee -a "$LOG_FILE" || {
      fail "Backend migration failed!"
    }
  fi
  info "Backend migrations complete"
}

# Restart services with zero-downtime approach
restart_services() {
  banner "Restarting services"

  if [[ -n "$TARGET_SERVICE" ]]; then
    log "Restarting $TARGET_SERVICE (zero-downtime)..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE up -d --no-deps --force-recreate $TARGET_SERVICE"
    else
      $COMPOSE up -d --no-deps --force-recreate "$TARGET_SERVICE" 2>&1 | tee -a "$LOG_FILE"
    fi
    info "$TARGET_SERVICE restarted"
  else
    # Restart infrastructure first, then app services
    local infra_services=(postgres-main postgres-auth redis nats)
    local app_services=(auth-service backend reverb queue-worker scheduler frontend dashboard pos pgadmin portainer)

    log "Bringing up infrastructure services..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE up -d --no-deps ${infra_services[*]}"
    else
      $COMPOSE up -d --no-deps "${infra_services[@]}" 2>&1 | tee -a "$LOG_FILE"
    fi
    info "Infrastructure services up"

    # Wait for databases to be healthy
    if ! $DRY_RUN; then
      log "Waiting for databases to become healthy..."
      local retries=30
      while [[ $retries -gt 0 ]]; do
        local pg_main pg_auth
        pg_main=$($COMPOSE ps --format '{{.Health}}' postgres-main 2>/dev/null || echo "unknown")
        pg_auth=$($COMPOSE ps --format '{{.Health}}' postgres-auth 2>/dev/null || echo "unknown")
        if [[ "$pg_main" == "healthy" && "$pg_auth" == "healthy" ]]; then
          info "Databases are healthy"
          break
        fi
        retries=$((retries - 1))
        sleep 2
      done
      if [[ $retries -eq 0 ]]; then
        warn "Timed out waiting for databases — continuing anyway"
      fi
    fi

    log "Bringing up application services..."
    for svc in "${app_services[@]}"; do
      log "  Starting $svc..."
      if $DRY_RUN; then
        log "  [DRY-RUN] $COMPOSE up -d --no-deps --force-recreate $svc"
      else
        $COMPOSE up -d --no-deps --force-recreate "$svc" 2>&1 | tee -a "$LOG_FILE"
      fi
    done
    info "All application services started"

    # Restart nginx last to pick up any upstream changes
    log "Reloading nginx..."
    if $DRY_RUN; then
      log "[DRY-RUN] $COMPOSE up -d --no-deps --force-recreate nginx"
    else
      $COMPOSE up -d --no-deps --force-recreate nginx 2>&1 | tee -a "$LOG_FILE"
    fi
    info "Nginx reloaded"
  fi
}

# Verify health endpoints
verify_health() {
  banner "Verifying health endpoints"

  if $DRY_RUN; then
    log "[DRY-RUN] Would check health endpoints"
    return
  fi

  local healthy=0
  local total=0

  declare -A HEALTH_URLS=(
    [frontend]="http://localhost:3000"
    [dashboard]="http://localhost:3001"
    [pos]="http://localhost:3002"
    [nginx-http]="http://localhost:80"
  )

  # If deploying specific service, only check that one
  if [[ -n "$TARGET_SERVICE" ]]; then
    local found_url="${HEALTH_URLS[$TARGET_SERVICE]:-}"
    if [[ -n "$found_url" ]]; then
      HEALTH_URLS=( [$TARGET_SERVICE]="$found_url" )
    else
      log "No HTTP health check defined for $TARGET_SERVICE — checking container status"
      local status
      status=$($COMPOSE ps --format '{{.Status}}' "$TARGET_SERVICE" 2>/dev/null || echo "unknown")
      if [[ "$status" == *"Up"* ]]; then
        info "$TARGET_SERVICE is running"
      else
        warn "$TARGET_SERVICE may not be healthy: $status"
      fi
      return
    fi
  fi

  # Give services a moment to start
  sleep 5

  for svc in "${!HEALTH_URLS[@]}"; do
    total=$((total + 1))
    local url="${HEALTH_URLS[$svc]}"
    local http_code
    http_code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 "$url" 2>/dev/null || echo "000")
    if [[ "$http_code" =~ ^(200|301|302|304)$ ]]; then
      info "$svc → $url → HTTP $http_code"
      healthy=$((healthy + 1))
    else
      warn "$svc → $url → HTTP $http_code (unhealthy)"
    fi
  done

  log "$healthy/$total endpoints healthy"
  if [[ $healthy -lt $total ]]; then
    warn "Some health checks failed — check service logs"
  fi
}

# Rollback to previous digests
do_rollback() {
  banner "Rolling back to previous deployment"

  if [[ ! -f "$ROLLBACK_FILE" ]]; then
    fail "No rollback digests found at $ROLLBACK_FILE"
  fi

  log "Restoring previous image versions..."
  while IFS='=' read -r svc digest; do
    [[ -z "$svc" || -z "$digest" || "$digest" == "unknown" ]] && continue
    log "  $svc → $digest"
    if ! $DRY_RUN; then
      docker pull "$digest" 2>&1 | tee -a "$LOG_FILE" || warn "Failed to pull $digest"
    fi
  done < "$ROLLBACK_FILE"

  info "Previous images restored"

  # Restart everything
  SKIP_MIGRATIONS=true
  restart_services
  verify_health
}

# Deployment summary
print_summary() {
  banner "Deployment Summary"

  if $DRY_RUN; then
    echo -e "${YELLOW}  Mode: DRY-RUN (no changes made)${NC}"
    return
  fi

  echo -e "${BOLD}  Timestamp:${NC}    $(ts)"
  echo -e "${BOLD}  Mode:${NC}         $(if $ROLLBACK; then echo 'ROLLBACK'; else echo 'DEPLOY'; fi)"
  if [[ -n "$TARGET_SERVICE" ]]; then
    echo -e "${BOLD}  Service:${NC}      $TARGET_SERVICE"
  else
    echo -e "${BOLD}  Service:${NC}      ALL"
  fi
  echo -e "${BOLD}  Migrations:${NC}   $(if $SKIP_MIGRATIONS; then echo 'SKIPPED'; else echo 'APPLIED'; fi)"
  echo ""

  # Container status
  $COMPOSE ps --format "table {{.Name}}\t{{.Status}}\t{{.Ports}}" 2>/dev/null || true
  echo ""

  info "Deployment complete. Logs: $LOG_FILE"
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  # Parse arguments
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --service)
        TARGET_SERVICE="${2:-}"
        [[ -z "$TARGET_SERVICE" ]] && fail "--service requires a service name"
        shift 2
        ;;
      --skip-migrations)
        SKIP_MIGRATIONS=true
        shift
        ;;
      --rollback)
        ROLLBACK=true
        shift
        ;;
      --dry-run)
        DRY_RUN=true
        shift
        ;;
      --help|-h)
        usage
        ;;
      *)
        fail "Unknown option: $1 (use --help for usage)"
        ;;
    esac
  done

  ensure_log_dir

  banner "Call Me — Deployment $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"
  log "Project directory: $PROJECT_DIR"
  log "Compose file: $COMPOSE_FILE"

  # Verify compose file exists
  [[ -f "$COMPOSE_FILE" ]] || fail "Compose file not found: $COMPOSE_FILE"

  cd "$PROJECT_DIR"

  # Load .env if present
  if [[ -f .env ]]; then
    log "Loading environment from .env"
    set -a; source .env; set +a
  else
    warn "No .env file found — relying on environment variables"
  fi

  if $ROLLBACK; then
    do_rollback
  else
    save_digests
    pull_images
    build_images
    run_migrations
    restart_services
    verify_health
  fi

  print_summary
}

main "$@"
