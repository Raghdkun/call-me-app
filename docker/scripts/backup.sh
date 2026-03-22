#!/usr/bin/env bash
# ============================================================================
# backup.sh — Database & file backup for Call Me e-commerce platform
# Designed for cron: 0 2 * * * /opt/callme/docker/scripts/backup.sh
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.prod.yml"
COMPOSE="docker compose -f $COMPOSE_FILE"
BACKUP_ROOT="/backups/callme"
DATE_STAMP="$(date '+%Y-%m-%d')"
TIME_STAMP="$(date '+%Y-%m-%d_%H-%M-%S')"
BACKUP_DIR="$BACKUP_ROOT/$DATE_STAMP"
LOG_DIR="/var/log/callme"
LOG_FILE="$LOG_DIR/backup.log"

# Retention policy
DAILY_RETENTION=7
WEEKLY_RETENTION=4
MONTHLY_RETENTION=12

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─── Defaults ───────────────────────────────────────────────────────────────
DRY_RUN=false
QUIET=false

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { $QUIET || echo -e "${BLUE}[$(ts)]${NC} $*"; echo "[$(ts)] $*" >> "$LOG_FILE" 2>/dev/null || true; }
info()   { $QUIET || echo -e "${GREEN}[$(ts)] ✔${NC} $*"; echo "[$(ts)] OK: $*" >> "$LOG_FILE" 2>/dev/null || true; }
warn()   { $QUIET || echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; echo "[$(ts)] WARN: $*" >> "$LOG_FILE" 2>/dev/null || true; }
fail()   { echo -e "${RED}[$(ts)] ✖${NC} $*" >&2; echo "[$(ts)] FAIL: $*" >> "$LOG_FILE" 2>/dev/null || true; send_notification "BACKUP FAILED: $*"; exit 1; }
banner() { $QUIET || echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

usage() {
  cat <<EOF
${BOLD}Call Me — Backup Script${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --dry-run       Print actions without executing them
  --quiet         Suppress stdout (logging to file only)
  --help          Show this help message

${YELLOW}Environment:${NC}
  AWS_BACKUP_BUCKET   S3 bucket name for remote backup (optional)
  AWS_PROFILE         AWS CLI profile (optional)
  NOTIFY_WEBHOOK      Webhook URL for failure notifications (optional)
  NOTIFY_EMAIL        Email for failure notifications (optional)

${YELLOW}Cron example:${NC}
  0 2 * * * /opt/callme/docker/scripts/backup.sh --quiet
EOF
  exit 0
}

send_notification() {
  local message="$1"
  local hostname
  hostname=$(hostname -f 2>/dev/null || hostname)

  # Webhook (Slack / Discord / generic)
  if [[ -n "${NOTIFY_WEBHOOK:-}" ]]; then
    curl -s -X POST -H 'Content-Type: application/json' \
      -d "{\"text\":\"🚨 [${hostname}] CallMe Backup: ${message}\"}" \
      "$NOTIFY_WEBHOOK" >/dev/null 2>&1 || true
  fi

  # Email via mail command
  if [[ -n "${NOTIFY_EMAIL:-}" ]] && command -v mail &>/dev/null; then
    echo "$message" | mail -s "[CallMe Backup] FAILURE on ${hostname}" "$NOTIFY_EMAIL" 2>/dev/null || true
  fi
}

ensure_dirs() {
  if $DRY_RUN; then
    log "[DRY-RUN] Would create: $BACKUP_DIR, $LOG_DIR"
    return
  fi
  mkdir -p "$BACKUP_DIR" "$LOG_DIR"
  chmod 750 "$BACKUP_DIR"
}

# ─── Backup PostgreSQL ─────────────────────────────────────────────────────
backup_postgres() {
  local service="$1"
  local db_name="$2"
  local db_user="$3"
  local dump_file="$BACKUP_DIR/${db_name}_${TIME_STAMP}.sql.gz"

  log "Backing up PostgreSQL: $db_name from $service..."

  if $DRY_RUN; then
    log "[DRY-RUN] $COMPOSE exec -T $service pg_dump -U $db_user -d $db_name | gzip > $dump_file"
    return
  fi

  $COMPOSE exec -T "$service" pg_dump \
    -U "$db_user" \
    -d "$db_name" \
    --no-owner \
    --no-privileges \
    --clean \
    --if-exists \
    2>>"$LOG_FILE" | gzip > "$dump_file"

  if [[ -s "$dump_file" ]]; then
    local size
    size=$(du -sh "$dump_file" | cut -f1)
    info "$db_name backup complete: $dump_file ($size)"
  else
    rm -f "$dump_file"
    fail "PostgreSQL backup for $db_name produced empty file"
  fi
}

# ─── Backup Redis ──────────────────────────────────────────────────────────
backup_redis() {
  local dump_file="$BACKUP_DIR/redis_${TIME_STAMP}.rdb"

  log "Backing up Redis..."

  if $DRY_RUN; then
    log "[DRY-RUN] Would trigger BGSAVE and copy dump.rdb"
    return
  fi

  # Trigger a background save
  $COMPOSE exec -T redis redis-cli \
    -a "${REDIS_PASSWORD:-}" \
    --no-auth-warning \
    BGSAVE 2>>"$LOG_FILE" || warn "BGSAVE command failed"

  # Wait for save to complete
  local retries=30
  while [[ $retries -gt 0 ]]; do
    local status
    status=$($COMPOSE exec -T redis redis-cli \
      -a "${REDIS_PASSWORD:-}" \
      --no-auth-warning \
      LASTSAVE 2>/dev/null || echo "")
    sleep 1
    local new_status
    new_status=$($COMPOSE exec -T redis redis-cli \
      -a "${REDIS_PASSWORD:-}" \
      --no-auth-warning \
      LASTSAVE 2>/dev/null || echo "")
    if [[ "$status" == "$new_status" && -n "$status" ]]; then
      break
    fi
    retries=$((retries - 1))
    sleep 1
  done

  # Copy the dump file
  local container_id
  container_id=$($COMPOSE ps -q redis 2>/dev/null)
  if [[ -n "$container_id" ]]; then
    docker cp "${container_id}:/data/dump.rdb" "$dump_file" 2>>"$LOG_FILE" || warn "Could not copy dump.rdb"
    # Also copy appendonly if it exists
    docker cp "${container_id}:/data/appendonly.aof" "$BACKUP_DIR/redis_appendonly_${TIME_STAMP}.aof" 2>>"$LOG_FILE" || true
  fi

  if [[ -s "$dump_file" ]]; then
    local size
    size=$(du -sh "$dump_file" | cut -f1)
    info "Redis backup complete: $dump_file ($size)"
  else
    warn "Redis backup file is empty or missing"
  fi
}

# ─── Backup Uploaded Files ─────────────────────────────────────────────────
backup_uploads() {
  local uploads_dir="$PROJECT_DIR/callme-backend/storage/app/public"
  local archive="$BACKUP_DIR/uploads_${TIME_STAMP}.tar.gz"

  log "Backing up uploaded files..."

  if $DRY_RUN; then
    log "[DRY-RUN] Would archive $uploads_dir → $archive"
    return
  fi

  # Also try backing up from Docker volume
  local container_id
  container_id=$($COMPOSE ps -q backend 2>/dev/null || true)

  if [[ -n "$container_id" ]]; then
    # Backup from running container's volume
    docker cp "${container_id}:/var/www/html/storage/app/public" "$BACKUP_DIR/uploads_raw" 2>>"$LOG_FILE" || true
    if [[ -d "$BACKUP_DIR/uploads_raw" ]]; then
      tar -czf "$archive" -C "$BACKUP_DIR" uploads_raw 2>>"$LOG_FILE"
      rm -rf "$BACKUP_DIR/uploads_raw"
    fi
  elif [[ -d "$uploads_dir" ]]; then
    tar -czf "$archive" -C "$(dirname "$uploads_dir")" "$(basename "$uploads_dir")" 2>>"$LOG_FILE"
  else
    warn "No uploads directory found — skipping"
    return
  fi

  if [[ -s "$archive" ]]; then
    local size
    size=$(du -sh "$archive" | cut -f1)
    info "Uploads backup complete: $archive ($size)"
  else
    warn "Uploads backup is empty"
  fi
}

# ─── Backup .env ───────────────────────────────────────────────────────────
backup_env() {
  local env_file="$PROJECT_DIR/.env"
  local dest="$BACKUP_DIR/env_${TIME_STAMP}.enc"

  log "Backing up .env file..."

  if $DRY_RUN; then
    log "[DRY-RUN] Would copy and encrypt .env"
    return
  fi

  if [[ -f "$env_file" ]]; then
    # Store as encrypted if openssl available, otherwise plain copy
    if command -v openssl &>/dev/null && [[ -n "${BACKUP_ENCRYPTION_KEY:-}" ]]; then
      openssl enc -aes-256-cbc -salt -pbkdf2 \
        -in "$env_file" \
        -out "$dest" \
        -pass "pass:${BACKUP_ENCRYPTION_KEY}" 2>>"$LOG_FILE"
      info ".env backup (encrypted): $dest"
    else
      cp "$env_file" "$BACKUP_DIR/env_${TIME_STAMP}.bak"
      chmod 600 "$BACKUP_DIR/env_${TIME_STAMP}.bak"
      info ".env backup: $BACKUP_DIR/env_${TIME_STAMP}.bak"
    fi
  else
    warn "No .env file found at $env_file"
  fi
}

# ─── S3 Upload ─────────────────────────────────────────────────────────────
upload_to_s3() {
  if [[ -z "${AWS_BACKUP_BUCKET:-}" ]]; then
    log "AWS_BACKUP_BUCKET not set — skipping S3 upload"
    return
  fi

  banner "Uploading to S3"

  if ! command -v aws &>/dev/null; then
    warn "AWS CLI not installed — skipping S3 upload"
    return
  fi

  local s3_path="s3://${AWS_BACKUP_BUCKET}/callme/${DATE_STAMP}/"
  local aws_opts=""
  [[ -n "${AWS_PROFILE:-}" ]] && aws_opts="--profile $AWS_PROFILE"

  log "Uploading $BACKUP_DIR → $s3_path"

  if $DRY_RUN; then
    log "[DRY-RUN] aws s3 sync $BACKUP_DIR $s3_path"
    return
  fi

  # shellcheck disable=SC2086
  aws s3 sync "$BACKUP_DIR" "$s3_path" \
    --storage-class STANDARD_IA \
    $aws_opts \
    2>>"$LOG_FILE" || {
    warn "S3 upload failed"
    send_notification "S3 upload failed for $DATE_STAMP backup"
    return
  }

  info "S3 upload complete: $s3_path"
}

# ─── Retention Cleanup ─────────────────────────────────────────────────────
apply_retention() {
  banner "Applying retention policy"

  if $DRY_RUN; then
    log "[DRY-RUN] Would apply retention: ${DAILY_RETENTION}d daily, ${WEEKLY_RETENTION}w weekly, ${MONTHLY_RETENTION}m monthly"
    return
  fi

  local today_epoch
  today_epoch=$(date +%s)

  # List all backup directories sorted
  for dir in "$BACKUP_ROOT"/????-??-??; do
    [[ -d "$dir" ]] || continue
    local dir_name
    dir_name=$(basename "$dir")

    # Parse date
    local dir_epoch
    dir_epoch=$(date -j -f '%Y-%m-%d' "$dir_name" +%s 2>/dev/null || date -d "$dir_name" +%s 2>/dev/null || continue)
    local age_days=$(( (today_epoch - dir_epoch) / 86400 ))

    # Determine day of week (1=Monday) and day of month
    local day_of_week day_of_month
    day_of_week=$(date -j -f '%Y-%m-%d' "$dir_name" +%u 2>/dev/null || date -d "$dir_name" +%u 2>/dev/null || echo "0")
    day_of_month=$(date -j -f '%Y-%m-%d' "$dir_name" +%d 2>/dev/null || date -d "$dir_name" +%d 2>/dev/null || echo "0")

    local keep=false

    # Daily retention
    if [[ $age_days -le $DAILY_RETENTION ]]; then
      keep=true
    fi

    # Weekly retention (keep Sundays)
    if [[ $age_days -le $((WEEKLY_RETENTION * 7)) && "$day_of_week" == "7" ]]; then
      keep=true
    fi

    # Monthly retention (keep 1st of month)
    if [[ $age_days -le $((MONTHLY_RETENTION * 31)) && "$day_of_month" == "01" ]]; then
      keep=true
    fi

    if ! $keep; then
      log "Removing old backup: $dir (${age_days} days old)"
      rm -rf "$dir"
    fi
  done

  info "Retention policy applied"
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --dry-run)  DRY_RUN=true; shift ;;
      --quiet)    QUIET=true; shift ;;
      --help|-h)  usage ;;
      *)          fail "Unknown option: $1 (use --help)" ;;
    esac
  done

  ensure_dirs

  banner "Call Me — Backup $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"
  log "Backup directory: $BACKUP_DIR"
  log "Project directory: $PROJECT_DIR"

  cd "$PROJECT_DIR"

  # Load .env for database credentials
  if [[ -f .env ]]; then
    set -a; source .env; set +a
  fi

  local start_time
  start_time=$(date +%s)

  # Run all backups
  backup_postgres "postgres-main" "callme_main" "${DB_MAIN_USER:-callme}"
  backup_postgres "postgres-auth" "callme_auth" "${DB_AUTH_USER:-callme_auth}"
  backup_redis
  backup_uploads
  backup_env
  upload_to_s3
  apply_retention

  local elapsed=$(( $(date +%s) - start_time ))
  local total_size
  total_size=$(du -sh "$BACKUP_DIR" 2>/dev/null | cut -f1 || echo "unknown")

  banner "Backup Complete"
  info "Duration: ${elapsed}s | Size: ${total_size} | Location: $BACKUP_DIR"
}

main "$@"
