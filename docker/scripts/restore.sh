#!/usr/bin/env bash
# ============================================================================
# restore.sh — Interactive database & file restore for Call Me platform
# Usage: ./restore.sh [--backup <date>] [--database <name>] [--all] [--dry-run] [--help]
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.prod.yml"
COMPOSE="docker compose -f $COMPOSE_FILE"
BACKUP_ROOT="/backups/callme"
LOG_DIR="/var/log/callme"
LOG_FILE="$LOG_DIR/restore.log"

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─── Defaults ───────────────────────────────────────────────────────────────
BACKUP_DATE=""
TARGET_DB=""
RESTORE_ALL=false
DRY_RUN=false
FORCE=false

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { echo -e "${BLUE}[$(ts)]${NC} $*"; echo "[$(ts)] $*" >> "$LOG_FILE" 2>/dev/null || true; }
info()   { echo -e "${GREEN}[$(ts)] ✔${NC} $*"; echo "[$(ts)] OK: $*" >> "$LOG_FILE" 2>/dev/null || true; }
warn()   { echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; echo "[$(ts)] WARN: $*" >> "$LOG_FILE" 2>/dev/null || true; }
fail()   { echo -e "${RED}[$(ts)] ✖${NC} $*" >&2; echo "[$(ts)] FAIL: $*" >> "$LOG_FILE" 2>/dev/null || true; exit 1; }
banner() { echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

usage() {
  cat <<EOF
${BOLD}Call Me — Restore Script${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --backup <date>       Restore from specific date (YYYY-MM-DD), or interactive
  --database <name>     Restore specific database: callme_main, callme_auth, redis, uploads
  --all                 Restore everything (all databases, Redis, uploads)
  --force               Skip confirmation prompts
  --dry-run             Print actions without executing them
  --help                Show this help message

${YELLOW}Examples:${NC}
  $(basename "$0")                                     # Interactive mode
  $(basename "$0") --backup 2026-03-04 --all           # Restore all from date
  $(basename "$0") --backup 2026-03-04 --database callme_main  # Restore specific DB
  $(basename "$0") --dry-run --all                     # Preview restore
EOF
  exit 0
}

# ─── List available backups ────────────────────────────────────────────────
list_backups() {
  local backups=()
  for dir in "$BACKUP_ROOT"/????-??-??; do
    [[ -d "$dir" ]] || continue
    local date_name
    date_name=$(basename "$dir")
    local contents
    contents=$(ls "$dir" 2>/dev/null | wc -l | tr -d ' ')
    local size
    size=$(du -sh "$dir" 2>/dev/null | cut -f1 || echo "?")
    backups+=("$date_name ($contents files, $size)")
  done

  if [[ ${#backups[@]} -eq 0 ]]; then
    fail "No backups found in $BACKUP_ROOT"
  fi

  echo ""
  echo -e "${BOLD}Available backups:${NC}"
  echo ""
  local idx=1
  for entry in "${backups[@]}"; do
    printf "  ${CYAN}%3d)${NC} %s\n" "$idx" "$entry"
    idx=$((idx + 1))
  done
  echo ""
}

# ─── Interactive backup selection ──────────────────────────────────────────
select_backup() {
  if [[ -n "$BACKUP_DATE" ]]; then
    if [[ ! -d "$BACKUP_ROOT/$BACKUP_DATE" ]]; then
      fail "Backup not found: $BACKUP_ROOT/$BACKUP_DATE"
    fi
    return
  fi

  list_backups

  local dirs=()
  for dir in "$BACKUP_ROOT"/????-??-??; do
    [[ -d "$dir" ]] && dirs+=("$(basename "$dir")")
  done

  read -rp "Select backup number (1-${#dirs[@]}): " choice
  if [[ ! "$choice" =~ ^[0-9]+$ ]] || [[ "$choice" -lt 1 ]] || [[ "$choice" -gt ${#dirs[@]} ]]; then
    fail "Invalid selection: $choice"
  fi

  BACKUP_DATE="${dirs[$((choice - 1))]}"
  info "Selected backup: $BACKUP_DATE"
}

# ─── Show backup contents ─────────────────────────────────────────────────
show_backup_contents() {
  local backup_dir="$BACKUP_ROOT/$BACKUP_DATE"

  echo ""
  echo -e "${BOLD}Backup contents ($BACKUP_DATE):${NC}"
  echo ""
  for file in "$backup_dir"/*; do
    [[ -f "$file" ]] || continue
    local name size
    name=$(basename "$file")
    size=$(du -sh "$file" 2>/dev/null | cut -f1 || echo "?")
    printf "  %-55s %s\n" "$name" "$size"
  done
  echo ""
}

# ─── Interactive component selection ───────────────────────────────────────
select_components() {
  if [[ -n "$TARGET_DB" ]] || $RESTORE_ALL; then
    return
  fi

  echo -e "${BOLD}What would you like to restore?${NC}"
  echo ""
  echo -e "  ${CYAN}1)${NC} callme_main (PostgreSQL main database)"
  echo -e "  ${CYAN}2)${NC} callme_auth (PostgreSQL auth database)"
  echo -e "  ${CYAN}3)${NC} redis (Redis data)"
  echo -e "  ${CYAN}4)${NC} uploads (Uploaded files)"
  echo -e "  ${CYAN}5)${NC} All of the above"
  echo ""
  read -rp "Select option (1-5): " choice

  case "$choice" in
    1) TARGET_DB="callme_main" ;;
    2) TARGET_DB="callme_auth" ;;
    3) TARGET_DB="redis" ;;
    4) TARGET_DB="uploads" ;;
    5) RESTORE_ALL=true ;;
    *) fail "Invalid selection: $choice" ;;
  esac
}

# ─── Confirm restore ──────────────────────────────────────────────────────
confirm_restore() {
  if $FORCE || $DRY_RUN; then
    return
  fi

  echo ""
  echo -e "${RED}${BOLD}⚠ WARNING: This will overwrite current data!${NC}"
  echo ""
  echo -e "  Backup:    ${BOLD}$BACKUP_DATE${NC}"
  if $RESTORE_ALL; then
    echo -e "  Restoring: ${BOLD}ALL components${NC}"
  else
    echo -e "  Restoring: ${BOLD}$TARGET_DB${NC}"
  fi
  echo ""
  read -rp "Type 'RESTORE' to confirm: " confirm
  if [[ "$confirm" != "RESTORE" ]]; then
    echo "Aborted."
    exit 0
  fi
}

# ─── Stop dependent services ──────────────────────────────────────────────
stop_services() {
  local services=("$@")
  if [[ ${#services[@]} -eq 0 ]]; then
    return
  fi

  log "Stopping dependent services: ${services[*]}"
  if $DRY_RUN; then
    log "[DRY-RUN] $COMPOSE stop ${services[*]}"
    return
  fi

  $COMPOSE stop "${services[@]}" 2>>"$LOG_FILE" || warn "Some services failed to stop"
  info "Services stopped"
}

# ─── Start services ───────────────────────────────────────────────────────
start_services() {
  local services=("$@")
  if [[ ${#services[@]} -eq 0 ]]; then
    return
  fi

  log "Starting services: ${services[*]}"
  if $DRY_RUN; then
    log "[DRY-RUN] $COMPOSE up -d ${services[*]}"
    return
  fi

  $COMPOSE up -d "${services[@]}" 2>>"$LOG_FILE"
  info "Services started"
}

# ─── Restore PostgreSQL ───────────────────────────────────────────────────
restore_postgres() {
  local db_name="$1"
  local service user
  case "$db_name" in
    callme_main)
      service="postgres-main"
      user="${DB_MAIN_USER:-callme}"
      ;;
    callme_auth)
      service="postgres-auth"
      user="${DB_AUTH_USER:-callme_auth}"
      ;;
    *)
      fail "Unknown database: $db_name"
      ;;
  esac

  local backup_dir="$BACKUP_ROOT/$BACKUP_DATE"
  local dump_file
  dump_file=$(ls -t "$backup_dir"/${db_name}_*.sql.gz 2>/dev/null | head -1 || true)

  if [[ -z "$dump_file" || ! -f "$dump_file" ]]; then
    warn "No backup found for $db_name in $BACKUP_DATE"
    return 1
  fi

  banner "Restoring $db_name from $(basename "$dump_file")"

  if $DRY_RUN; then
    log "[DRY-RUN] gunzip -c $dump_file | $COMPOSE exec -T $service psql -U $user -d $db_name"
    return 0
  fi

  # Stop services that depend on this database
  case "$db_name" in
    callme_main)
      stop_services backend reverb queue-worker scheduler
      ;;
    callme_auth)
      stop_services auth-service
      ;;
  esac

  # Ensure database container is running
  $COMPOSE up -d "$service" 2>>"$LOG_FILE"
  sleep 3

  # Wait for database to be healthy
  local retries=30
  while [[ $retries -gt 0 ]]; do
    if $COMPOSE exec -T "$service" pg_isready -U "$user" -d "$db_name" &>/dev/null; then
      break
    fi
    retries=$((retries - 1))
    sleep 2
  done
  [[ $retries -eq 0 ]] && fail "Database $service did not become ready"

  # Restore
  log "Restoring dump to $db_name..."
  gunzip -c "$dump_file" | $COMPOSE exec -T "$service" psql \
    -U "$user" \
    -d "$db_name" \
    --single-transaction \
    --set ON_ERROR_STOP=off \
    2>>"$LOG_FILE" || warn "Restore completed with warnings"

  info "$db_name restored successfully"

  # Restart dependent services
  case "$db_name" in
    callme_main)
      start_services backend reverb queue-worker scheduler
      ;;
    callme_auth)
      start_services auth-service
      ;;
  esac
}

# ─── Restore Redis ────────────────────────────────────────────────────────
restore_redis() {
  local backup_dir="$BACKUP_ROOT/$BACKUP_DATE"
  local dump_file
  dump_file=$(ls -t "$backup_dir"/redis_*.rdb 2>/dev/null | head -1 || true)

  if [[ -z "$dump_file" || ! -f "$dump_file" ]]; then
    warn "No Redis backup found in $BACKUP_DATE"
    return 1
  fi

  banner "Restoring Redis from $(basename "$dump_file")"

  if $DRY_RUN; then
    log "[DRY-RUN] Would stop Redis, replace dump.rdb, and restart"
    return 0
  fi

  # Stop all services that use Redis
  stop_services auth-service backend reverb queue-worker scheduler

  $COMPOSE stop redis 2>>"$LOG_FILE"

  # Copy dump file into volume
  local container_id
  # Start redis briefly to get the volume path
  $COMPOSE up -d redis 2>>"$LOG_FILE"
  sleep 2
  container_id=$($COMPOSE ps -q redis)
  $COMPOSE stop redis 2>>"$LOG_FILE"

  if [[ -n "$container_id" ]]; then
    docker cp "$dump_file" "${container_id}:/data/dump.rdb" 2>>"$LOG_FILE"
    info "Redis dump.rdb copied"
  else
    warn "Could not get Redis container ID"
    return 1
  fi

  # Restart Redis and dependent services
  start_services redis
  sleep 3
  start_services auth-service backend reverb queue-worker scheduler

  info "Redis restored successfully"
}

# ─── Restore Uploads ──────────────────────────────────────────────────────
restore_uploads() {
  local backup_dir="$BACKUP_ROOT/$BACKUP_DATE"
  local archive
  archive=$(ls -t "$backup_dir"/uploads_*.tar.gz 2>/dev/null | head -1 || true)

  if [[ -z "$archive" || ! -f "$archive" ]]; then
    warn "No uploads backup found in $BACKUP_DATE"
    return 1
  fi

  banner "Restoring uploads from $(basename "$archive")"

  if $DRY_RUN; then
    log "[DRY-RUN] Would extract $archive to backend storage volume"
    return 0
  fi

  # Extract to temp dir then copy into volume
  local tmp_dir
  tmp_dir=$(mktemp -d)
  tar -xzf "$archive" -C "$tmp_dir" 2>>"$LOG_FILE"

  local container_id
  container_id=$($COMPOSE ps -q backend 2>/dev/null || true)
  if [[ -n "$container_id" ]]; then
    # Find the extracted directory
    local source_dir
    source_dir=$(find "$tmp_dir" -mindepth 1 -maxdepth 1 -type d | head -1)
    if [[ -n "$source_dir" ]]; then
      docker cp "$source_dir/." "${container_id}:/var/www/html/storage/app/public/" 2>>"$LOG_FILE"
      info "Uploads restored to backend container"
    else
      # Try flat files
      docker cp "$tmp_dir/." "${container_id}:/var/www/html/storage/app/public/" 2>>"$LOG_FILE"
      info "Uploads restored to backend container"
    fi
  else
    warn "Backend container not running — cannot restore uploads to volume"
    warn "Files extracted to $tmp_dir"
    return 1
  fi

  rm -rf "$tmp_dir"
  info "Uploads restored successfully"
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --backup)
        BACKUP_DATE="${2:-}"
        [[ -z "$BACKUP_DATE" ]] && fail "--backup requires a date (YYYY-MM-DD)"
        shift 2
        ;;
      --database)
        TARGET_DB="${2:-}"
        [[ -z "$TARGET_DB" ]] && fail "--database requires a name"
        shift 2
        ;;
      --all)
        RESTORE_ALL=true
        shift
        ;;
      --force)
        FORCE=true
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
        fail "Unknown option: $1 (use --help)"
        ;;
    esac
  done

  mkdir -p "$LOG_DIR" 2>/dev/null || true

  banner "Call Me — Restore $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"

  cd "$PROJECT_DIR"

  # Load .env
  if [[ -f .env ]]; then
    set -a; source .env; set +a
  fi

  # Interactive selection
  select_backup
  show_backup_contents
  select_components
  confirm_restore

  local start_time
  start_time=$(date +%s)
  local restored=0
  local failed=0

  # Perform restore
  if $RESTORE_ALL; then
    restore_postgres "callme_main" && restored=$((restored+1)) || failed=$((failed+1))
    restore_postgres "callme_auth" && restored=$((restored+1)) || failed=$((failed+1))
    restore_redis && restored=$((restored+1)) || failed=$((failed+1))
    restore_uploads && restored=$((restored+1)) || failed=$((failed+1))
  else
    case "$TARGET_DB" in
      callme_main|callme_auth)
        restore_postgres "$TARGET_DB" && restored=$((restored+1)) || failed=$((failed+1))
        ;;
      redis)
        restore_redis && restored=$((restored+1)) || failed=$((failed+1))
        ;;
      uploads)
        restore_uploads && restored=$((restored+1)) || failed=$((failed+1))
        ;;
      *)
        fail "Unknown target: $TARGET_DB"
        ;;
    esac
  fi

  local elapsed=$(( $(date +%s) - start_time ))

  banner "Restore Complete"
  echo -e "  ${BOLD}Backup:${NC}     $BACKUP_DATE"
  echo -e "  ${BOLD}Restored:${NC}   $restored component(s)"
  if [[ $failed -gt 0 ]]; then
    echo -e "  ${RED}${BOLD}Failed:${NC}     $failed component(s)"
  fi
  echo -e "  ${BOLD}Duration:${NC}   ${elapsed}s"
  echo ""

  if [[ $failed -gt 0 ]]; then
    exit 1
  fi
}

main "$@"
