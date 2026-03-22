#!/usr/bin/env bash
# ============================================================================
# generate-keys.sh — Generate JWT RSA keys and optional Laravel APP_KEY
# Usage: ./generate-keys.sh [--app-key] [--force] [--dry-run] [--help]
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
KEYS_DIR="$PROJECT_DIR/docker/keys"
PRIVATE_KEY="$KEYS_DIR/private.pem"
PUBLIC_KEY="$KEYS_DIR/public.pem"
KEY_SIZE=4096

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─── Defaults ───────────────────────────────────────────────────────────────
GENERATE_APP_KEY=false
FORCE=false
DRY_RUN=false

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { echo -e "${BLUE}[$(ts)]${NC} $*"; }
info()   { echo -e "${GREEN}[$(ts)] ✔${NC} $*"; }
warn()   { echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; }
fail()   { echo -e "${RED}[$(ts)] ✖${NC} $*" >&2; exit 1; }
banner() { echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

usage() {
  cat <<EOF
${BOLD}Call Me — Key Generation Script${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --app-key     Also generate a Laravel APP_KEY (base64 encoded)
  --force       Overwrite existing keys without prompting
  --dry-run     Print actions without executing them
  --help        Show this help message

${YELLOW}Output:${NC}
  $PRIVATE_KEY   (${KEY_SIZE}-bit RSA private key, mode 600)
  $PUBLIC_KEY    (RSA public key, mode 644)
EOF
  exit 0
}

check_openssl() {
  if ! command -v openssl &>/dev/null; then
    fail "openssl is required but not installed"
  fi
  log "OpenSSL version: $(openssl version)"
}

generate_rsa_keys() {
  banner "Generating ${KEY_SIZE}-bit RSA Key Pair"

  if [[ -f "$PRIVATE_KEY" || -f "$PUBLIC_KEY" ]] && ! $FORCE; then
    if $DRY_RUN; then
      log "[DRY-RUN] Keys already exist — would prompt for overwrite"
      return
    fi
    warn "Keys already exist:"
    [[ -f "$PRIVATE_KEY" ]] && echo "  - $PRIVATE_KEY"
    [[ -f "$PUBLIC_KEY" ]]  && echo "  - $PUBLIC_KEY"
    echo ""
    read -rp "Overwrite existing keys? (y/N): " confirm
    if [[ "$confirm" != "y" && "$confirm" != "Y" ]]; then
      echo "Aborted."
      exit 0
    fi
  fi

  if $DRY_RUN; then
    log "[DRY-RUN] Would generate:"
    log "  Private key: $PRIVATE_KEY (${KEY_SIZE}-bit RSA)"
    log "  Public key:  $PUBLIC_KEY"
    return
  fi

  mkdir -p "$KEYS_DIR"

  # Generate private key
  log "Generating private key (${KEY_SIZE}-bit RSA)..."
  openssl genpkey -algorithm RSA \
    -pkeyopt "rsa_keygen_bits:${KEY_SIZE}" \
    -out "$PRIVATE_KEY" \
    2>/dev/null

  # Extract public key
  log "Extracting public key..."
  openssl rsa -pubout \
    -in "$PRIVATE_KEY" \
    -out "$PUBLIC_KEY" \
    2>/dev/null

  # Set permissions
  chmod 600 "$PRIVATE_KEY"
  chmod 644 "$PUBLIC_KEY"

  info "Private key: $PRIVATE_KEY (mode 600)"
  info "Public key:  $PUBLIC_KEY (mode 644)"

  # Verify keys
  log "Verifying key pair..."
  local test_data="callme-key-verification-test"
  local sig_ok=false

  if echo "$test_data" | openssl dgst -sha256 -sign "$PRIVATE_KEY" | \
    openssl dgst -sha256 -verify "$PUBLIC_KEY" -signature /dev/stdin <<< "$test_data" &>/dev/null; then
    sig_ok=true
  fi

  # Alternative verification: compare modulus
  local priv_mod pub_mod
  priv_mod=$(openssl rsa -noout -modulus -in "$PRIVATE_KEY" 2>/dev/null | md5sum || echo "a")
  pub_mod=$(openssl rsa -pubin -noout -modulus -in "$PUBLIC_KEY" 2>/dev/null | md5sum || echo "b")

  if [[ "$priv_mod" == "$pub_mod" ]]; then
    info "Key pair verified (modulus match)"
  elif $sig_ok; then
    info "Key pair verified (signature test)"
  else
    warn "Key pair verification could not be confirmed — check manually"
  fi
}

generate_app_key() {
  if ! $GENERATE_APP_KEY; then
    return
  fi

  banner "Generating Laravel APP_KEY"

  local app_key
  app_key="base64:$(openssl rand -base64 32)"

  if $DRY_RUN; then
    log "[DRY-RUN] Would generate APP_KEY"
    return
  fi

  info "Generated APP_KEY: $app_key"

  # Update .env if it exists
  local env_file="$PROJECT_DIR/.env"
  if [[ -f "$env_file" ]]; then
    if grep -q "^APP_KEY=" "$env_file"; then
      local current
      current=$(grep "^APP_KEY=" "$env_file" | head -1)
      if [[ "$current" == "APP_KEY=" || "$current" == "APP_KEY=base64:GENERATE_ME" ]]; then
        sed -i.bak "s|^APP_KEY=.*|APP_KEY=$app_key|" "$env_file"
        rm -f "$env_file.bak"
        info "Updated APP_KEY in $env_file"
      else
        warn "APP_KEY already set in .env — not overwriting"
        warn "To update manually: APP_KEY=$app_key"
      fi
    else
      echo "APP_KEY=$app_key" >> "$env_file"
      info "Added APP_KEY to $env_file"
    fi
  else
    warn "No .env file found — add this to your .env:"
    echo ""
    echo "  APP_KEY=$app_key"
    echo ""
  fi
}

print_summary() {
  banner "Key Generation Summary"

  echo -e "  ${BOLD}Keys Directory:${NC}  $KEYS_DIR"
  echo ""

  if [[ -f "$PRIVATE_KEY" ]]; then
    local key_bits
    key_bits=$(openssl rsa -in "$PRIVATE_KEY" -text -noout 2>/dev/null | head -1 || echo "unknown")
    echo -e "  ${BOLD}Private Key:${NC}     $PRIVATE_KEY"
    echo -e "  ${BOLD}Key Info:${NC}        $key_bits"
    echo -e "  ${BOLD}Permissions:${NC}     $(stat -f '%Lp' "$PRIVATE_KEY" 2>/dev/null || stat -c '%a' "$PRIVATE_KEY" 2>/dev/null || echo '?')"
  fi

  if [[ -f "$PUBLIC_KEY" ]]; then
    echo -e "  ${BOLD}Public Key:${NC}      $PUBLIC_KEY"
    echo -e "  ${BOLD}Permissions:${NC}     $(stat -f '%Lp' "$PUBLIC_KEY" 2>/dev/null || stat -c '%a' "$PUBLIC_KEY" 2>/dev/null || echo '?')"
  fi

  echo ""
  echo -e "${YELLOW}Usage in docker-compose:${NC}"
  echo "  volumes:"
  echo "    - ./docker/keys:/keys:ro"
  echo ""
  echo -e "${YELLOW}Auth service config:${NC}"
  echo "  JWT_PRIVATE_KEY_PATH: /keys/private.pem"
  echo "  JWT_PUBLIC_KEY_PATH:  /keys/public.pem"
  echo ""
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --app-key)  GENERATE_APP_KEY=true; shift ;;
      --force)    FORCE=true; shift ;;
      --dry-run)  DRY_RUN=true; shift ;;
      --help|-h)  usage ;;
      *)          fail "Unknown option: $1 (use --help)" ;;
    esac
  done

  banner "Call Me — Key Generation $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"

  check_openssl
  generate_rsa_keys
  generate_app_key
  print_summary
}

main "$@"
