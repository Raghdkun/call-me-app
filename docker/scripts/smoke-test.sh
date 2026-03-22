#!/usr/bin/env bash
# ─────────────────────────────────────────────────────────
# Call Me – Smoke Test Suite
# Validates a running deployment end-to-end
# ─────────────────────────────────────────────────────────
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"

# ── Defaults ─────────────────────────────────────────────
DOMAIN="${DOMAIN:-localhost}"
SCHEME="${SCHEME:-http}"
TIMEOUT=10
VERBOSE=false
EXIT_CODE=0
TOTAL=0
PASSED=0
FAILED=0
SKIPPED=0

# ── Colors ───────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
NC='\033[0m'

# ── Usage ────────────────────────────────────────────────
usage() {
  cat <<EOF
Usage: $(basename "$0") [OPTIONS]

Smoke tests for Call Me platform deployment.

Options:
  --domain DOMAIN   Base domain (default: localhost)
  --scheme SCHEME   http or https (default: http)
  --timeout SECS    Request timeout (default: 10)
  --verbose         Show response bodies
  --help            Show this help

Examples:
  $(basename "$0")                              # Test localhost
  $(basename "$0") --domain callme.com --scheme https  # Test production
EOF
  exit 0
}

# ── Args ─────────────────────────────────────────────────
while [[ $# -gt 0 ]]; do
  case "$1" in
    --domain)  DOMAIN="$2"; shift 2 ;;
    --scheme)  SCHEME="$2"; shift 2 ;;
    --timeout) TIMEOUT="$2"; shift 2 ;;
    --verbose) VERBOSE=true; shift ;;
    --help)    usage ;;
    *)         echo "Unknown option: $1"; usage ;;
  esac
done

# ── Helpers ──────────────────────────────────────────────
log()  { echo -e "${BLUE}[$(date +%H:%M:%S)]${NC} $*"; }
pass() { PASSED=$((PASSED + 1)); TOTAL=$((TOTAL + 1)); echo -e "  ${GREEN}✓${NC} $*"; }
fail() { FAILED=$((FAILED + 1)); TOTAL=$((TOTAL + 1)); EXIT_CODE=1; echo -e "  ${RED}✗${NC} $*"; }
skip() { SKIPPED=$((SKIPPED + 1)); TOTAL=$((TOTAL + 1)); echo -e "  ${YELLOW}⊘${NC} $* (skipped)"; }

# HTTP test: check_url <url> <expected_status> <description> [body_contains]
check_url() {
  local url="$1"
  local expected="$2"
  local desc="$3"
  local body_check="${4:-}"

  local response
  local http_code
  local body

  response=$(curl -sS -o /dev/null -w "%{http_code}" --max-time "$TIMEOUT" "$url" 2>/dev/null) || response="000"

  if [[ "$response" == "$expected" ]]; then
    if [[ -n "$body_check" ]]; then
      body=$(curl -sS --max-time "$TIMEOUT" "$url" 2>/dev/null) || body=""
      if echo "$body" | grep -qi "$body_check"; then
        pass "$desc (HTTP $response)"
      else
        fail "$desc (HTTP $response, missing: $body_check)"
      fi
      [[ "$VERBOSE" == "true" ]] && echo "    Body: ${body:0:200}"
    else
      pass "$desc (HTTP $response)"
    fi
  else
    fail "$desc (expected $expected, got $response)"
  fi
}

# Docker service check
check_docker_service() {
  local service="$1"
  local desc="$2"

  if docker compose -f "$ROOT_DIR/docker-compose.prod.yml" ps --status running "$service" 2>/dev/null | grep -q "$service"; then
    pass "$desc is running"
  elif docker compose -f "$ROOT_DIR/docker-compose.yml" ps --status running "$service" 2>/dev/null | grep -q "$service"; then
    pass "$desc is running (dev)"
  else
    fail "$desc is NOT running"
  fi
}

# ── Banner ───────────────────────────────────────────────
echo ""
echo -e "${CYAN}╔═══════════════════════════════════════════════╗${NC}"
echo -e "${CYAN}║        Call Me – Smoke Test Suite             ║${NC}"
echo -e "${CYAN}╠═══════════════════════════════════════════════╣${NC}"
echo -e "${CYAN}║  Domain:  ${DOMAIN}$(printf '%*s' $((28 - ${#DOMAIN})) '')║${NC}"
echo -e "${CYAN}║  Scheme:  ${SCHEME}$(printf '%*s' $((28 - ${#SCHEME})) '')║${NC}"
echo -e "${CYAN}╚═══════════════════════════════════════════════╝${NC}"
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 1. Docker Services
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "1. Docker Services"
check_docker_service "postgres-main"  "PostgreSQL (main)"
check_docker_service "postgres-auth"  "PostgreSQL (auth)"
check_docker_service "redis"          "Redis"
check_docker_service "nats"           "NATS"
check_docker_service "auth-service"   "Auth Service"
check_docker_service "backend"        "Backend (Laravel)"
check_docker_service "frontend"       "Frontend"
check_docker_service "dashboard"      "Dashboard"
check_docker_service "pos"            "POS"
check_docker_service "nginx"          "Nginx"
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 2. Health Endpoints
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "2. Health Endpoints"

if [[ "$DOMAIN" == "localhost" ]]; then
  # Direct port access for local testing
  check_url "http://localhost:8000/health" "200" "Auth /health"
  check_url "http://localhost:8000/ready"  "200" "Auth /ready"
  check_url "http://localhost:8080/api/v1/health" "200" "Backend /health"
  check_url "http://localhost:3000" "200" "Frontend home"
  check_url "http://localhost:3001" "200" "Dashboard home"
  check_url "http://localhost:3002" "200" "POS home"
else
  # Subdomain access for production
  check_url "${SCHEME}://auth.${DOMAIN}/health" "200" "Auth /health"
  check_url "${SCHEME}://auth.${DOMAIN}/ready"  "200" "Auth /ready"
  check_url "${SCHEME}://api.${DOMAIN}/api/v1/health" "200" "Backend /health"
  check_url "${SCHEME}://${DOMAIN}" "200" "Frontend home"
  check_url "${SCHEME}://dashboard.${DOMAIN}" "200" "Dashboard home"
  check_url "${SCHEME}://pos.${DOMAIN}" "200" "POS home"
fi
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 3. API Endpoints
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "3. API Endpoints (Public)"

if [[ "$DOMAIN" == "localhost" ]]; then
  API_BASE="http://localhost:8080/api/v1"
else
  API_BASE="${SCHEME}://api.${DOMAIN}/api/v1"
fi

check_url "${API_BASE}/products"   "200" "GET /products"
check_url "${API_BASE}/categories" "200" "GET /categories"
check_url "${API_BASE}/brands"     "200" "GET /brands"
check_url "${API_BASE}/pages"      "200" "GET /pages"
check_url "${API_BASE}/banners"    "200" "GET /banners"
check_url "${API_BASE}/currencies" "200" "GET /currencies"
check_url "${API_BASE}/settings"   "200" "GET /settings"
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 4. Auth Flow
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "4. Auth Flow"

if [[ "$DOMAIN" == "localhost" ]]; then
  AUTH_BASE="http://localhost:8000"
else
  AUTH_BASE="${SCHEME}://auth.${DOMAIN}"
fi

# Registration attempt (should return 422 for missing fields or 201)
REG_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" --max-time "$TIMEOUT" \
  -X POST -H "Content-Type: application/json" \
  -d '{}' \
  "${AUTH_BASE}/api/v1/auth/register" 2>/dev/null) || REG_STATUS="000"

if [[ "$REG_STATUS" == "422" || "$REG_STATUS" == "400" ]]; then
  pass "POST /register validates input (HTTP $REG_STATUS)"
elif [[ "$REG_STATUS" == "000" ]]; then
  fail "POST /register not reachable"
else
  pass "POST /register responded (HTTP $REG_STATUS)"
fi

# Login attempt (should return 401 or 422 for bad credentials)
LOGIN_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" --max-time "$TIMEOUT" \
  -X POST -H "Content-Type: application/json" \
  -d '{"email":"smoke@test.local","password":"wrong"}' \
  "${AUTH_BASE}/api/v1/auth/login" 2>/dev/null) || LOGIN_STATUS="000"

if [[ "$LOGIN_STATUS" == "401" || "$LOGIN_STATUS" == "422" ]]; then
  pass "POST /login rejects bad credentials (HTTP $LOGIN_STATUS)"
elif [[ "$LOGIN_STATUS" == "000" ]]; then
  fail "POST /login not reachable"
else
  pass "POST /login responded (HTTP $LOGIN_STATUS)"
fi
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 5. SSL / TLS (production only)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "5. SSL / TLS"

if [[ "$SCHEME" == "https" ]]; then
  for subdomain in "" "api." "auth." "dashboard." "pos." "ws."; do
    HOST="${subdomain}${DOMAIN}"
    EXPIRY=$(echo | openssl s_client -servername "$HOST" -connect "$HOST:443" 2>/dev/null | \
             openssl x509 -noout -enddate 2>/dev/null | cut -d= -f2)
    if [[ -n "$EXPIRY" ]]; then
      EXPIRY_EPOCH=$(date -j -f "%b %d %H:%M:%S %Y %Z" "$EXPIRY" +%s 2>/dev/null || date -d "$EXPIRY" +%s 2>/dev/null || echo "0")
      NOW_EPOCH=$(date +%s)
      DAYS_LEFT=$(( (EXPIRY_EPOCH - NOW_EPOCH) / 86400 ))
      if [[ $DAYS_LEFT -gt 14 ]]; then
        pass "SSL $HOST (expires in ${DAYS_LEFT}d)"
      elif [[ $DAYS_LEFT -gt 0 ]]; then
        fail "SSL $HOST expiring soon (${DAYS_LEFT}d)"
      else
        fail "SSL $HOST EXPIRED"
      fi
    else
      fail "SSL $HOST — cannot read certificate"
    fi
  done
else
  skip "SSL checks (not using HTTPS)"
fi
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 6. Database Connectivity
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "6. Database Connectivity"

COMPOSE_FILE="$ROOT_DIR/docker-compose.prod.yml"
[[ ! -f "$COMPOSE_FILE" ]] && COMPOSE_FILE="$ROOT_DIR/docker-compose.yml"

if docker compose -f "$COMPOSE_FILE" exec -T postgres-main pg_isready -U callme 2>/dev/null | grep -q "accepting"; then
  pass "PostgreSQL (main) accepting connections"
else
  fail "PostgreSQL (main) not ready"
fi

if docker compose -f "$COMPOSE_FILE" exec -T postgres-auth pg_isready -U callme_auth 2>/dev/null | grep -q "accepting"; then
  pass "PostgreSQL (auth) accepting connections"
else
  fail "PostgreSQL (auth) not ready"
fi

if docker compose -f "$COMPOSE_FILE" exec -T redis redis-cli ping 2>/dev/null | grep -q "PONG"; then
  pass "Redis responding to PING"
else
  fail "Redis not responding"
fi
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# 7. WebSocket (Reverb)
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
log "7. WebSocket (Reverb)"

if [[ "$DOMAIN" == "localhost" ]]; then
  WS_URL="http://localhost:8080"
else
  WS_URL="${SCHEME}://ws.${DOMAIN}"
fi

WS_STATUS=$(curl -sS -o /dev/null -w "%{http_code}" --max-time "$TIMEOUT" "$WS_URL" 2>/dev/null) || WS_STATUS="000"
if [[ "$WS_STATUS" != "000" ]]; then
  pass "WebSocket endpoint reachable (HTTP $WS_STATUS)"
else
  fail "WebSocket endpoint not reachable"
fi
echo ""

# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
# Summary
# ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
echo -e "${CYAN}───────────────────────────────────────────────${NC}"
echo -e "  Total:   ${TOTAL}"
echo -e "  ${GREEN}Passed:  ${PASSED}${NC}"
echo -e "  ${RED}Failed:  ${FAILED}${NC}"
echo -e "  ${YELLOW}Skipped: ${SKIPPED}${NC}"
echo -e "${CYAN}───────────────────────────────────────────────${NC}"

if [[ $FAILED -eq 0 ]]; then
  echo -e "\n${GREEN}All smoke tests passed!${NC}\n"
else
  echo -e "\n${RED}${FAILED} smoke test(s) failed.${NC}\n"
fi

exit $EXIT_CODE
