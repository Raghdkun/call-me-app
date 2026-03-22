#!/usr/bin/env bash
# ============================================================================
# setup-ssl.sh — SSL certificate setup with Let's Encrypt for Call Me platform
# Usage: ./setup-ssl.sh [--staging] [--dry-run] [--help]
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/../.." && pwd)"
SSL_DIR="$PROJECT_DIR/docker/ssl"
CERTBOT_DIR="$SSL_DIR/certbot"
WEBROOT_DIR="$SSL_DIR/webroot"
LIVE_DIR="$CERTBOT_DIR/conf/live"
DHPARAM_FILE="$SSL_DIR/dhparam.pem"

# ─── Colors ─────────────────────────────────────────────────────────────────
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
CYAN='\033[0;36m'
BOLD='\033[1m'
NC='\033[0m'

# ─── Defaults ───────────────────────────────────────────────────────────────
STAGING=false
DRY_RUN=false
DOMAIN="${DOMAIN:-callme.com}"
EMAIL="${CERTBOT_EMAIL:-admin@${DOMAIN}}"

# All domains
DOMAINS=(
  "$DOMAIN"
  "api.$DOMAIN"
  "auth.$DOMAIN"
  "dashboard.$DOMAIN"
  "pos.$DOMAIN"
  "ws.$DOMAIN"
  "pgadmin.$DOMAIN"
)

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { echo -e "${BLUE}[$(ts)]${NC} $*"; }
info()   { echo -e "${GREEN}[$(ts)] ✔${NC} $*"; }
warn()   { echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; }
fail()   { echo -e "${RED}[$(ts)] ✖${NC} $*" >&2; exit 1; }
banner() { echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

usage() {
  cat <<EOF
${BOLD}Call Me — SSL Certificate Setup${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --staging     Use Let's Encrypt staging environment (for testing)
  --dry-run     Print actions without executing them
  --help        Show this help message

${YELLOW}Environment:${NC}
  DOMAIN          Base domain (default: callme.com)
  CERTBOT_EMAIL   Email for Let's Encrypt notifications

${YELLOW}Domains configured:${NC}
$(printf "  - %s\n" "${DOMAINS[@]}")
EOF
  exit 0
}

ensure_dirs() {
  log "Creating SSL directories..."
  if $DRY_RUN; then
    log "[DRY-RUN] mkdir -p $SSL_DIR $CERTBOT_DIR/conf $CERTBOT_DIR/www $WEBROOT_DIR"
    return
  fi
  mkdir -p "$SSL_DIR" "$CERTBOT_DIR/conf" "$CERTBOT_DIR/www" "$WEBROOT_DIR"
  info "SSL directories created"
}

# ─── Generate self-signed certificate for initial nginx start ──────────────
generate_self_signed() {
  banner "Generating self-signed certificate"

  local cert_dir="$SSL_DIR/self-signed"

  if $DRY_RUN; then
    log "[DRY-RUN] Would generate self-signed cert in $cert_dir"
    return
  fi

  mkdir -p "$cert_dir"

  if [[ -f "$cert_dir/fullchain.pem" && -f "$cert_dir/privkey.pem" ]]; then
    info "Self-signed certificate already exists — skipping"
    return
  fi

  log "Generating self-signed certificate for initial nginx startup..."

  openssl req -x509 -nodes -newkey rsa:2048 \
    -days 365 \
    -keyout "$cert_dir/privkey.pem" \
    -out "$cert_dir/fullchain.pem" \
    -subj "/C=US/ST=State/L=City/O=CallMe/CN=${DOMAIN}" \
    2>/dev/null

  # Create symlinks so nginx config can use a single path initially
  local default_live="$LIVE_DIR/$DOMAIN"
  mkdir -p "$default_live"
  if [[ ! -f "$default_live/fullchain.pem" ]]; then
    ln -sf "$cert_dir/fullchain.pem" "$default_live/fullchain.pem"
    ln -sf "$cert_dir/privkey.pem" "$default_live/privkey.pem"
  fi

  info "Self-signed certificate generated at $cert_dir"
}

# ─── Generate Diffie-Hellman parameters ───────────────────────────────────
generate_dhparam() {
  banner "Generating Diffie-Hellman parameters"

  if [[ -f "$DHPARAM_FILE" ]]; then
    info "dhparam.pem already exists — skipping"
    return
  fi

  if $DRY_RUN; then
    log "[DRY-RUN] Would generate 2048-bit DH parameters at $DHPARAM_FILE"
    return
  fi

  log "Generating 2048-bit DH parameters (this may take a minute)..."
  openssl dhparam -out "$DHPARAM_FILE" 2048 2>/dev/null
  chmod 644 "$DHPARAM_FILE"

  info "DH parameters generated: $DHPARAM_FILE"
}

# ─── Request Let's Encrypt certificates ───────────────────────────────────
request_certificates() {
  banner "Requesting Let's Encrypt certificates"

  # Build domain arguments
  local domain_args=""
  for d in "${DOMAINS[@]}"; do
    domain_args="$domain_args -d $d"
  done

  local staging_arg=""
  if $STAGING; then
    staging_arg="--staging"
    warn "Using Let's Encrypt STAGING environment"
  fi

  if $DRY_RUN; then
    log "[DRY-RUN] Would request certificates for: ${DOMAINS[*]}"
    log "[DRY-RUN] docker run certbot/certbot certonly --webroot ${staging_arg} ${domain_args}"
    return
  fi

  # Ensure nginx is running with webroot support
  log "Ensuring nginx is running for ACME challenge..."

  # Create a minimal nginx config for ACME challenges if needed
  local acme_conf="$PROJECT_DIR/docker/nginx/conf.d/acme-challenge.conf"
  if [[ ! -f "$acme_conf" ]]; then
    cat > "$acme_conf" << 'NGINX_CONF'
# Temporary ACME challenge config — will be superseded by full config
server {
    listen 80;
    server_name _;

    location /.well-known/acme-challenge/ {
        root /var/www/certbot;
    }

    location / {
        return 301 https://$host$request_uri;
    }
}
NGINX_CONF
    info "Created ACME challenge nginx config"
  fi

  # Request certificate using certbot Docker image
  log "Running certbot..."
  # shellcheck disable=SC2086
  docker run --rm \
    -v "$CERTBOT_DIR/conf:/etc/letsencrypt" \
    -v "$CERTBOT_DIR/www:/var/www/certbot" \
    certbot/certbot certonly \
      --webroot \
      --webroot-path=/var/www/certbot \
      --email "$EMAIL" \
      --agree-tos \
      --no-eff-email \
      --force-renewal \
      $staging_arg \
      $domain_args \
    2>&1 || {
    # If webroot fails (nginx not ready), try standalone
    warn "Webroot challenge failed — trying standalone mode..."
    docker run --rm \
      -p 80:80 \
      -v "$CERTBOT_DIR/conf:/etc/letsencrypt" \
      certbot/certbot certonly \
        --standalone \
        --email "$EMAIL" \
        --agree-tos \
        --no-eff-email \
        --force-renewal \
        $staging_arg \
        $domain_args \
      2>&1 || fail "Certificate request failed"
  }

  # Update symlinks for nginx
  local live_domain_dir="$LIVE_DIR/$DOMAIN"
  if [[ -d "$live_domain_dir" ]]; then
    info "Certificates obtained and stored in $live_domain_dir"
  else
    warn "Certificate directory not found at expected path"
  fi
}

# ─── Set up auto-renewal cron ─────────────────────────────────────────────
setup_renewal_cron() {
  banner "Setting up auto-renewal"

  local renewal_script="$SCRIPT_DIR/renew-ssl.sh"

  if $DRY_RUN; then
    log "[DRY-RUN] Would create renewal script and cron job"
    return
  fi

  # Create renewal script
  cat > "$renewal_script" << RENEW_SCRIPT
#!/usr/bin/env bash
# Auto-generated SSL renewal script
set -euo pipefail

CERTBOT_DIR="$CERTBOT_DIR"
COMPOSE_FILE="$COMPOSE_FILE"

# Renew certificates
docker run --rm \\
  -v "\$CERTBOT_DIR/conf:/etc/letsencrypt" \\
  -v "\$CERTBOT_DIR/www:/var/www/certbot" \\
  certbot/certbot renew --quiet

# Reload nginx to pick up new certs
docker compose -f "\$COMPOSE_FILE" exec -T nginx nginx -s reload 2>/dev/null || true

echo "[\$(date '+%Y-%m-%d %H:%M:%S')] SSL renewal check complete" >> /var/log/callme/ssl-renewal.log
RENEW_SCRIPT

  chmod +x "$renewal_script"
  info "Renewal script created: $renewal_script"

  # Add cron job (twice daily as recommended by Let's Encrypt)
  local cron_entry="0 3,15 * * * $renewal_script"
  if crontab -l 2>/dev/null | grep -qF "$renewal_script"; then
    info "Renewal cron job already exists"
  else
    (crontab -l 2>/dev/null || true; echo "$cron_entry") | crontab -
    info "Cron job added: $cron_entry"
  fi
}

# ─── Print summary ───────────────────────────────────────────────────────
print_summary() {
  banner "SSL Setup Summary"

  echo -e "  ${BOLD}Domain:${NC}         $DOMAIN"
  echo -e "  ${BOLD}Subdomains:${NC}     ${DOMAINS[*]:1}"
  echo -e "  ${BOLD}SSL Dir:${NC}        $SSL_DIR"
  echo -e "  ${BOLD}Certbot Dir:${NC}    $CERTBOT_DIR"
  echo -e "  ${BOLD}DH Params:${NC}      $DHPARAM_FILE"
  echo -e "  ${BOLD}Staging:${NC}        $STAGING"
  echo ""

  if [[ -f "$LIVE_DIR/$DOMAIN/fullchain.pem" ]]; then
    local expiry
    expiry=$(openssl x509 -enddate -noout -in "$LIVE_DIR/$DOMAIN/fullchain.pem" 2>/dev/null | cut -d= -f2 || echo "unknown")
    echo -e "  ${BOLD}Certificate:${NC}    ${GREEN}INSTALLED${NC}"
    echo -e "  ${BOLD}Expires:${NC}        $expiry"
  else
    echo -e "  ${BOLD}Certificate:${NC}    ${YELLOW}Self-signed (pending Let's Encrypt)${NC}"
  fi
  echo ""

  echo -e "${YELLOW}Nginx SSL config should reference:${NC}"
  echo "  ssl_certificate     /etc/nginx/ssl/certbot/conf/live/$DOMAIN/fullchain.pem;"
  echo "  ssl_certificate_key /etc/nginx/ssl/certbot/conf/live/$DOMAIN/privkey.pem;"
  echo "  ssl_dhparam         /etc/nginx/ssl/dhparam.pem;"
  echo ""
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --staging)  STAGING=true; shift ;;
      --dry-run)  DRY_RUN=true; shift ;;
      --help|-h)  usage ;;
      *)          fail "Unknown option: $1 (use --help)" ;;
    esac
  done

  banner "Call Me — SSL Setup $(if $STAGING; then echo '[STAGING]'; fi) $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"

  # Load .env for DOMAIN
  if [[ -f "$PROJECT_DIR/.env" ]]; then
    set -a; source "$PROJECT_DIR/.env"; set +a
    DOMAIN="${DOMAIN:-callme.com}"
    EMAIL="${CERTBOT_EMAIL:-admin@${DOMAIN}}"
    # Rebuild DOMAINS array with loaded DOMAIN
    DOMAINS=(
      "$DOMAIN"
      "api.$DOMAIN"
      "auth.$DOMAIN"
      "dashboard.$DOMAIN"
      "pos.$DOMAIN"
      "ws.$DOMAIN"
      "pgadmin.$DOMAIN"
    )
  fi

  log "Domain: $DOMAIN"
  log "Email: $EMAIL"
  log "Domains: ${DOMAINS[*]}"

  ensure_dirs
  generate_self_signed
  generate_dhparam
  request_certificates
  setup_renewal_cron
  print_summary
}

main "$@"
