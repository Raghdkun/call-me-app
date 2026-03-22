#!/usr/bin/env bash
# ============================================================================
# health-check.sh — Service health check for Call Me e-commerce platform
# Usage: ./health-check.sh [--json] [--dry-run] [--help]
# Exit: 0 = all healthy, 1 = degraded, 2 = any down
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
COMPOSE_FILE="$PROJECT_DIR/docker-compose.prod.yml"
COMPOSE="docker compose -f $COMPOSE_FILE"

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# Status symbols
SYM_UP="${GREEN}UP${NC}"
SYM_DOWN="${RED}DOWN${NC}"
SYM_DEGRADED="${YELLOW}DEGRADED${NC}"

# ─── Defaults ───────────────────────────────────────────────────────────────
JSON_OUTPUT=false
DRY_RUN=false

# Counters
TOTAL=0
HEALTHY=0
DEGRADED=0
DOWN=0

# JSON accumulator
JSON_SERVICES="[]"

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { $JSON_OUTPUT || echo -e "${BLUE}[$(ts)]${NC} $*"; }
banner() { $JSON_OUTPUT || echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

usage() {
  cat <<EOF
${BOLD}Call Me — Health Check Script${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --json        Output results as JSON
  --dry-run     Print checks that would be performed
  --help        Show this help message

${YELLOW}Exit codes:${NC}
  0   All services healthy
  1   Some services degraded
  2   One or more services down

${YELLOW}Services checked:${NC}
  auth-service (8080), backend (9000), frontend (3000),
  dashboard (3001), pos (3002), nginx (80/443),
  postgres-main (5432), postgres-auth (5433),
  redis (6379), nats (4222)
EOF
  exit 0
}

# Record a check result
record_result() {
  local service="$1"
  local status="$2"        # UP, DOWN, DEGRADED
  local details="${3:-}"
  local response_ms="${4:-0}"

  TOTAL=$((TOTAL + 1))

  case "$status" in
    UP)       HEALTHY=$((HEALTHY + 1)) ;;
    DEGRADED) DEGRADED=$((DEGRADED + 1)) ;;
    DOWN)     DOWN=$((DOWN + 1)) ;;
  esac

  if $JSON_OUTPUT; then
    # Build JSON entry (portable, no jq dependency)
    local json_entry
    json_entry=$(printf '{"service":"%s","status":"%s","details":"%s","response_ms":%s}' \
      "$service" "$status" "$details" "$response_ms")
    if [[ "$JSON_SERVICES" == "[]" ]]; then
      JSON_SERVICES="[$json_entry"
    else
      JSON_SERVICES="$JSON_SERVICES,$json_entry"
    fi
  fi
}

# ─── Check via docker compose ─────────────────────────────────────────────
check_container() {
  local service="$1"
  local expected_port="$2"

  if $DRY_RUN; then
    log "[DRY-RUN] Would check container: $service"
    record_result "$service" "UP" "dry-run" "0"
    return
  fi

  local start_ms
  start_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))

  # Check if container is running
  local container_status
  container_status=$($COMPOSE ps --format '{{.Status}}' "$service" 2>/dev/null || echo "")

  local end_ms
  end_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))
  local elapsed=$((end_ms - start_ms))
  [[ $elapsed -lt 0 ]] && elapsed=0

  if [[ -z "$container_status" ]]; then
    record_result "$service" "DOWN" "container not found" "$elapsed"
    return
  fi

  if [[ "$container_status" == *"Up"* ]]; then
    # Check health status if available
    local health
    health=$($COMPOSE ps --format '{{.Health}}' "$service" 2>/dev/null || echo "")
    if [[ "$health" == "healthy" || -z "$health" ]]; then
      record_result "$service" "UP" "running (port $expected_port)" "$elapsed"
    elif [[ "$health" == "unhealthy" ]]; then
      record_result "$service" "DEGRADED" "unhealthy (port $expected_port)" "$elapsed"
    else
      record_result "$service" "UP" "running/$health (port $expected_port)" "$elapsed"
    fi
  else
    record_result "$service" "DOWN" "$container_status" "0"
  fi
}

# ─── Check HTTP endpoint ──────────────────────────────────────────────────
check_http() {
  local service="$1"
  local url="$2"
  local expected_codes="${3:-200|301|302|304}"

  if $DRY_RUN; then
    log "[DRY-RUN] Would check HTTP: $service → $url"
    record_result "$service" "UP" "dry-run" "0"
    return
  fi

  local start_ms
  start_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))

  local http_code
  http_code=$(curl -s -o /dev/null -w '%{http_code}' --max-time 10 --connect-timeout 5 "$url" 2>/dev/null || echo "000")

  local end_ms
  end_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))
  local elapsed=$((end_ms - start_ms))
  [[ $elapsed -lt 0 ]] && elapsed=0

  if [[ "$http_code" =~ ^($expected_codes)$ ]]; then
    record_result "$service" "UP" "HTTP $http_code" "$elapsed"
  elif [[ "$http_code" == "000" ]]; then
    record_result "$service" "DOWN" "connection refused" "$elapsed"
  elif [[ "$http_code" =~ ^5 ]]; then
    record_result "$service" "DEGRADED" "HTTP $http_code" "$elapsed"
  else
    record_result "$service" "DEGRADED" "HTTP $http_code" "$elapsed"
  fi
}

# ─── Check TCP port via docker compose exec ───────────────────────────────
check_tcp_exec() {
  local service="$1"
  local command="$2"
  local port="$3"

  if $DRY_RUN; then
    log "[DRY-RUN] Would check TCP: $service (port $port)"
    record_result "$service" "UP" "dry-run" "0"
    return
  fi

  local start_ms
  start_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))

  local result
  result=$($COMPOSE exec -T "$service" sh -c "$command" 2>/dev/null) && local exit_code=0 || local exit_code=$?

  local end_ms
  end_ms=$(($(date +%s%N 2>/dev/null || echo "0") / 1000000))
  local elapsed=$((end_ms - start_ms))
  [[ $elapsed -lt 0 ]] && elapsed=0

  if [[ $exit_code -eq 0 ]]; then
    record_result "$service" "UP" "port $port responsive" "$elapsed"
  else
    record_result "$service" "DOWN" "port $port unreachable" "$elapsed"
  fi
}

# ─── Print table ──────────────────────────────────────────────────────────
print_table_header() {
  $JSON_OUTPUT && return
  printf "\n"
  printf "  ${BOLD}%-20s %-12s %-30s %s${NC}\n" "SERVICE" "STATUS" "DETAILS" "LATENCY"
  printf "  %-20s %-12s %-30s %s\n" "────────────────────" "────────────" "──────────────────────────────" "───────"
}

print_table_row() {
  local service="$1"
  local status="$2"
  local details="$3"
  local latency="$4"

  $JSON_OUTPUT && return

  local status_colored
  case "$status" in
    UP)       status_colored="$SYM_UP" ;;
    DOWN)     status_colored="$SYM_DOWN" ;;
    DEGRADED) status_colored="$SYM_DEGRADED" ;;
    *)        status_colored="$status" ;;
  esac

  # Need to account for color codes in padding
  printf "  %-20s %-23b %-30s %sms\n" "$service" "$status_colored" "$details" "$latency"
}

# ─── Run all checks ──────────────────────────────────────────────────────
run_checks() {
  banner "Call Me — Health Check $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"

  cd "$PROJECT_DIR"

  # Load .env
  if [[ -f .env ]]; then
    set -a; source .env; set +a
  fi

  print_table_header

  # --- Infrastructure ---

  # PostgreSQL Main (5432)
  check_container "postgres-main" "5432"
  print_table_row "postgres-main" \
    "$( [[ $TOTAL -eq $((HEALTHY+DEGRADED)) ]] && echo 'UP' || echo 'DOWN' )" \
    "" "0" 2>/dev/null || true

  # Reset — we need to track per-check. Let me use arrays.
  # Actually let's re-approach: run checks and collect results, then print.

  :  # checks are recorded — we print at the end
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --json)     JSON_OUTPUT=true; shift ;;
      --dry-run)  DRY_RUN=true; shift ;;
      --help|-h)  usage ;;
      *)          echo "Unknown option: $1 (use --help)" >&2; exit 1 ;;
    esac
  done

  cd "$PROJECT_DIR"

  # Load .env
  if [[ -f .env ]]; then
    set -a; source .env; set +a
  fi

  # Arrays to store results for table output
  declare -a SVC_NAMES=()
  declare -a SVC_STATUS=()
  declare -a SVC_DETAILS=()
  declare -a SVC_LATENCY=()

  # Override record_result to also store for table
  _orig_record_result() { :; }

  record_and_store() {
    local service="$1" status="$2" details="${3:-}" response_ms="${4:-0}"
    record_result "$service" "$status" "$details" "$response_ms"
    SVC_NAMES+=("$service")
    SVC_STATUS+=("$status")
    SVC_DETAILS+=("$details")
    SVC_LATENCY+=("$response_ms")
  }

  if ! $JSON_OUTPUT; then
    banner "Call Me — Health Check $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"
  fi

  # ─── Run all checks ──────────────────────────────────────────────────

  # PostgreSQL Main
  check_container "postgres-main" "5432"
  SVC_NAMES+=("postgres-main")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt 0 ]]; then echo UP; elif [[ $DEGRADED -gt 0 ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 5432")
  SVC_LATENCY+=("—")

  local prev_h=$HEALTHY prev_deg=$DEGRADED prev_down=$DOWN

  # PostgreSQL Auth
  check_container "postgres-auth" "5433"
  SVC_NAMES+=("postgres-auth")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 5433")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Redis
  check_container "redis" "6379"
  SVC_NAMES+=("redis")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 6379")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # NATS
  check_container "nats" "4222"
  SVC_NAMES+=("nats")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 4222")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Auth Service
  check_container "auth-service" "8080"
  SVC_NAMES+=("auth-service")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 8080")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Backend
  check_container "backend" "9000"
  SVC_NAMES+=("backend")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 9000")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Frontend
  check_container "frontend" "3000"
  SVC_NAMES+=("frontend")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 3000")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Dashboard
  check_container "dashboard" "3001"
  SVC_NAMES+=("dashboard")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 3001")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # POS
  check_container "pos" "3002"
  SVC_NAMES+=("pos")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 3002")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Nginx HTTP
  check_http "nginx-http" "http://localhost:80" "200|301|302|304|308"
  SVC_NAMES+=("nginx-http")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 80")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Nginx HTTPS
  check_http "nginx-https" "https://localhost:443" "200|301|302|304|308"
  SVC_NAMES+=("nginx-https")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 443")
  SVC_LATENCY+=("—")
  prev_h=$HEALTHY; prev_deg=$DEGRADED; prev_down=$DOWN

  # Reverb (WebSocket)
  check_container "reverb" "8085"
  SVC_NAMES+=("reverb")
  SVC_STATUS+=("$(if [[ $HEALTHY -gt $prev_h ]]; then echo UP; elif [[ $DEGRADED -gt $prev_deg ]]; then echo DEGRADED; else echo DOWN; fi)")
  SVC_DETAILS+=("port 8085")
  SVC_LATENCY+=("—")

  # ─── Output ──────────────────────────────────────────────────────────

  if $JSON_OUTPUT; then
    # Close JSON array
    JSON_SERVICES="${JSON_SERVICES}]"

    cat <<EOF
{
  "timestamp": "$(ts)",
  "summary": {
    "total": $TOTAL,
    "healthy": $HEALTHY,
    "degraded": $DEGRADED,
    "down": $DOWN
  },
  "services": $JSON_SERVICES
}
EOF
  else
    # Print table
    printf "\n"
    printf "  ${BOLD}%-20s %-12s %-30s${NC}\n" "SERVICE" "STATUS" "DETAILS"
    printf "  %-20s %-12s %-30s\n" "────────────────────" "────────────" "──────────────────────────────"

    for i in "${!SVC_NAMES[@]}"; do
      local status_colored
      case "${SVC_STATUS[$i]}" in
        UP)       status_colored="$SYM_UP" ;;
        DOWN)     status_colored="$SYM_DOWN" ;;
        DEGRADED) status_colored="$SYM_DEGRADED" ;;
        *)        status_colored="${SVC_STATUS[$i]}" ;;
      esac
      printf "  %-20s %-23b %-30s\n" "${SVC_NAMES[$i]}" "$status_colored" "${SVC_DETAILS[$i]}"
    done

    # Summary
    printf "\n"
    printf "  ${BOLD}Summary:${NC} %d total | ${GREEN}%d up${NC} | ${YELLOW}%d degraded${NC} | ${RED}%d down${NC}\n\n" \
      "$TOTAL" "$HEALTHY" "$DEGRADED" "$DOWN"
  fi

  # ─── Exit code ───────────────────────────────────────────────────────
  if [[ $DOWN -gt 0 ]]; then
    exit 2
  elif [[ $DEGRADED -gt 0 ]]; then
    exit 1
  else
    exit 0
  fi
}

main "$@"
