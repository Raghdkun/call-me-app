#!/usr/bin/env bash
# ============================================================================
# setup-server.sh — Initial VPS setup for Call Me e-commerce platform
# Usage: ./setup-server.sh [--dry-run] [--help]
# Tested on: Ubuntu 22.04+ / Debian 12+
# ============================================================================
set -euo pipefail

# ─── Constants ──────────────────────────────────────────────────────────────
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
DEPLOY_USER="callme"
DEPLOY_HOME="/opt/callme"
BACKUP_DIR="/backups/callme"
LOG_DIR="/var/log/callme"
REPO_URL="${REPO_URL:-git@github.com:your-org/call-me-app.git}"
SWAP_SIZE="2G"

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

# ─── Functions ──────────────────────────────────────────────────────────────
ts() { date '+%Y-%m-%d %H:%M:%S'; }

log()    { echo -e "${BLUE}[$(ts)]${NC} $*"; }
info()   { echo -e "${GREEN}[$(ts)] ✔${NC} $*"; }
warn()   { echo -e "${YELLOW}[$(ts)] ⚠${NC} $*"; }
fail()   { echo -e "${RED}[$(ts)] ✖${NC} $*" >&2; exit 1; }
banner() { echo -e "\n${CYAN}${BOLD}═══ $* ═══${NC}\n"; }

run_cmd() {
  if $DRY_RUN; then
    log "[DRY-RUN] $*"
  else
    eval "$@"
  fi
}

usage() {
  cat <<EOF
${BOLD}Call Me — Initial Server Setup${NC}

${YELLOW}Usage:${NC}
  $(basename "$0") [OPTIONS]

${YELLOW}Options:${NC}
  --dry-run     Print actions without executing them
  --help        Show this help message

${YELLOW}What this script does:${NC}
  1. Install Docker & Docker Compose plugin
  2. Install certbot
  3. Create deployment user ($DEPLOY_USER)
  4. Create required directories
  5. Configure UFW firewall
  6. Configure fail2ban
  7. Set up log rotation
  8. Set up swap (${SWAP_SIZE})
  9. Set up cron jobs
  10. Clone repository & create initial .env

${YELLOW}Requirements:${NC}
  - Ubuntu 22.04+ or Debian 12+
  - Root or sudo access
  - Internet connectivity

${YELLOW}Environment:${NC}
  REPO_URL    Git repository URL (default: $REPO_URL)
EOF
  exit 0
}

check_root() {
  if [[ $EUID -ne 0 ]]; then
    fail "This script must be run as root (use sudo)"
  fi
}

detect_os() {
  if [[ -f /etc/os-release ]]; then
    # shellcheck disable=SC1091
    source /etc/os-release
    log "Detected OS: $PRETTY_NAME"
  else
    warn "Could not detect OS — proceeding with Ubuntu/Debian assumptions"
  fi
}

# ─── 1. Install Docker ────────────────────────────────────────────────────
install_docker() {
  banner "1. Installing Docker & Docker Compose"

  if command -v docker &>/dev/null; then
    local docker_version
    docker_version=$(docker --version)
    info "Docker already installed: $docker_version"

    if docker compose version &>/dev/null; then
      info "Docker Compose plugin already installed"
      return
    fi
  fi

  log "Installing Docker prerequisites..."
  run_cmd "apt-get update -qq"
  run_cmd "apt-get install -y -qq ca-certificates curl gnupg lsb-release apt-transport-https"

  log "Adding Docker GPG key..."
  run_cmd "install -m 0755 -d /etc/apt/keyrings"
  run_cmd "curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc"
  run_cmd "chmod a+r /etc/apt/keyrings/docker.asc"

  log "Adding Docker repository..."
  if ! $DRY_RUN; then
    local arch
    arch=$(dpkg --print-architecture)
    local codename
    codename=$(. /etc/os-release && echo "$VERSION_CODENAME")
    echo "deb [arch=$arch signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $codename stable" \
      > /etc/apt/sources.list.d/docker.list
  fi

  log "Installing Docker Engine..."
  run_cmd "apt-get update -qq"
  run_cmd "apt-get install -y -qq docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin"

  log "Enabling Docker service..."
  run_cmd "systemctl enable docker"
  run_cmd "systemctl start docker"

  info "Docker installed successfully"
}

# ─── 2. Install Certbot ──────────────────────────────────────────────────
install_certbot() {
  banner "2. Installing Certbot"

  if command -v certbot &>/dev/null; then
    info "Certbot already installed: $(certbot --version 2>&1 || true)"
    return
  fi

  log "Installing certbot via snap..."
  if command -v snap &>/dev/null; then
    run_cmd "snap install core 2>/dev/null || true"
    run_cmd "snap refresh core 2>/dev/null || true"
    run_cmd "snap install --classic certbot"
    run_cmd "ln -sf /snap/bin/certbot /usr/bin/certbot 2>/dev/null || true"
  else
    log "snap not available — installing certbot via apt..."
    run_cmd "apt-get install -y -qq certbot"
  fi

  info "Certbot installed"
}

# ─── 3. Create Deployment User ───────────────────────────────────────────
create_deploy_user() {
  banner "3. Creating deployment user"

  if id "$DEPLOY_USER" &>/dev/null; then
    info "User $DEPLOY_USER already exists"
  else
    log "Creating system user: $DEPLOY_USER"
    run_cmd "useradd -r -m -d $DEPLOY_HOME -s /bin/bash $DEPLOY_USER"
    info "User $DEPLOY_USER created"
  fi

  # Add to docker group
  log "Adding $DEPLOY_USER to docker group..."
  run_cmd "usermod -aG docker $DEPLOY_USER"

  # Set up SSH directory
  if ! $DRY_RUN; then
    local ssh_dir="$DEPLOY_HOME/.ssh"
    mkdir -p "$ssh_dir"
    chmod 700 "$ssh_dir"
    touch "$ssh_dir/authorized_keys"
    chmod 600 "$ssh_dir/authorized_keys"
    chown -R "$DEPLOY_USER:$DEPLOY_USER" "$ssh_dir"
  fi

  info "Deployment user configured"
  warn "Remember to add SSH public keys to $DEPLOY_HOME/.ssh/authorized_keys"
}

# ─── 4. Create Directories ──────────────────────────────────────────────
create_directories() {
  banner "4. Creating required directories"

  local dirs=("$DEPLOY_HOME" "$BACKUP_DIR" "$LOG_DIR")

  for dir in "${dirs[@]}"; do
    if [[ -d "$dir" ]]; then
      info "Directory exists: $dir"
    else
      log "Creating: $dir"
      run_cmd "mkdir -p $dir"
    fi
  done

  # Set ownership
  run_cmd "chown -R $DEPLOY_USER:$DEPLOY_USER $DEPLOY_HOME"
  run_cmd "chown -R $DEPLOY_USER:$DEPLOY_USER $BACKUP_DIR"
  run_cmd "chown -R $DEPLOY_USER:$DEPLOY_USER $LOG_DIR"

  info "Directories created and owned by $DEPLOY_USER"
}

# ─── 5. Configure UFW Firewall ──────────────────────────────────────────
configure_firewall() {
  banner "5. Configuring UFW Firewall"

  if ! command -v ufw &>/dev/null; then
    log "Installing UFW..."
    run_cmd "apt-get install -y -qq ufw"
  fi

  log "Configuring firewall rules..."

  # Default policies
  run_cmd "ufw default deny incoming"
  run_cmd "ufw default allow outgoing"

  # Allow SSH
  run_cmd "ufw allow 22/tcp comment 'SSH'"

  # Allow HTTP/HTTPS
  run_cmd "ufw allow 80/tcp comment 'HTTP'"
  run_cmd "ufw allow 443/tcp comment 'HTTPS'"

  # Allow Portainer
  run_cmd "ufw allow 9443/tcp comment 'Portainer'"

  # Enable UFW
  if ! $DRY_RUN; then
    echo "y" | ufw enable 2>/dev/null || ufw enable
  else
    log "[DRY-RUN] ufw enable"
  fi

  info "Firewall configured: SSH(22), HTTP(80), HTTPS(443), Portainer(9443)"

  if ! $DRY_RUN; then
    ufw status verbose
  fi
}

# ─── 6. Configure fail2ban ──────────────────────────────────────────────
configure_fail2ban() {
  banner "6. Configuring fail2ban"

  if ! command -v fail2ban-client &>/dev/null; then
    log "Installing fail2ban..."
    run_cmd "apt-get install -y -qq fail2ban"
  fi

  local jail_conf="/etc/fail2ban/jail.local"

  if [[ -f "$jail_conf" ]] && ! $DRY_RUN; then
    info "fail2ban jail.local already exists — preserving"
  else
    log "Creating fail2ban configuration..."
    if ! $DRY_RUN; then
      cat > "$jail_conf" << 'F2B_CONF'
[DEFAULT]
bantime  = 3600
findtime = 600
maxretry = 5
backend  = auto
action   = %(action_)s

[sshd]
enabled  = true
port     = ssh
filter   = sshd
logpath  = /var/log/auth.log
maxretry = 3
bantime  = 7200

[nginx-http-auth]
enabled  = true
filter   = nginx-http-auth
logpath  = /var/log/callme/nginx-error.log
maxretry = 5

[nginx-limit-req]
enabled  = true
filter   = nginx-limit-req
logpath  = /var/log/callme/nginx-error.log
maxretry = 10
findtime = 120
bantime  = 600
F2B_CONF
    fi
  fi

  run_cmd "systemctl enable fail2ban"
  run_cmd "systemctl restart fail2ban"

  info "fail2ban configured and running"
}

# ─── 7. Set up Log Rotation ─────────────────────────────────────────────
setup_log_rotation() {
  banner "7. Setting up log rotation"

  local logrotate_conf="/etc/logrotate.d/callme"

  if [[ -f "$logrotate_conf" ]] && ! $DRY_RUN; then
    info "logrotate config already exists — preserving"
    return
  fi

  log "Creating logrotate configuration..."
  if ! $DRY_RUN; then
    cat > "$logrotate_conf" << 'LOGROTATE_CONF'
/var/log/callme/*.log {
    daily
    missingok
    rotate 14
    compress
    delaycompress
    notifempty
    create 0640 callme callme
    sharedscripts
    postrotate
        # Signal Docker containers to reopen logs if needed
        docker kill --signal=USR1 callme-prod-nginx 2>/dev/null || true
    endscript
}
LOGROTATE_CONF
  else
    log "[DRY-RUN] Would create $logrotate_conf"
  fi

  info "Log rotation configured (14 days, compressed)"
}

# ─── 8. Set up Swap ─────────────────────────────────────────────────────
setup_swap() {
  banner "8. Setting up swap (${SWAP_SIZE})"

  # Check existing swap
  local current_swap
  current_swap=$(swapon --show --noheadings 2>/dev/null | wc -l)

  if [[ "$current_swap" -gt 0 ]]; then
    info "Swap already configured:"
    if ! $DRY_RUN; then
      swapon --show
    fi
    return
  fi

  local swapfile="/swapfile"

  log "Creating ${SWAP_SIZE} swap file..."
  run_cmd "fallocate -l ${SWAP_SIZE} $swapfile"
  run_cmd "chmod 600 $swapfile"
  run_cmd "mkswap $swapfile"
  run_cmd "swapon $swapfile"

  # Make permanent
  if ! $DRY_RUN; then
    if ! grep -q "$swapfile" /etc/fstab; then
      echo "$swapfile none swap sw 0 0" >> /etc/fstab
    fi

    # Optimize swap settings
    sysctl vm.swappiness=10 2>/dev/null || true
    sysctl vm.vfs_cache_pressure=50 2>/dev/null || true

    if ! grep -q "vm.swappiness" /etc/sysctl.conf; then
      echo "vm.swappiness=10" >> /etc/sysctl.conf
      echo "vm.vfs_cache_pressure=50" >> /etc/sysctl.conf
    fi
  fi

  info "Swap configured: ${SWAP_SIZE}"
}

# ─── 9. Set up Cron Jobs ────────────────────────────────────────────────
setup_cron_jobs() {
  banner "9. Setting up cron jobs"

  local cron_file="/etc/cron.d/callme"

  if [[ -f "$cron_file" ]] && ! $DRY_RUN; then
    info "Cron file already exists — preserving"
    cat "$cron_file"
    return
  fi

  log "Creating cron jobs..."
  if ! $DRY_RUN; then
    cat > "$cron_file" << CRON_CONF
# Call Me Platform — Automated Tasks
SHELL=/bin/bash
PATH=/usr/local/sbin:/usr/local/bin:/sbin:/bin:/usr/sbin:/usr/bin

# Database & file backup — daily at 2:00 AM
0 2 * * * $DEPLOY_USER $DEPLOY_HOME/docker/scripts/backup.sh --quiet >> $LOG_DIR/backup-cron.log 2>&1

# SSL certificate renewal — twice daily (Let's Encrypt recommendation)
0 3,15 * * * root $DEPLOY_HOME/docker/scripts/renew-ssl.sh >> $LOG_DIR/ssl-renewal.log 2>&1

# Docker system cleanup — weekly on Sunday at 4:00 AM
0 4 * * 0 root docker system prune -af --volumes --filter "until=168h" >> $LOG_DIR/docker-prune.log 2>&1

# Health check — every 5 minutes
*/5 * * * * $DEPLOY_USER $DEPLOY_HOME/docker/scripts/health-check.sh --json >> $LOG_DIR/health-check.log 2>&1
CRON_CONF
    chmod 644 "$cron_file"
  else
    log "[DRY-RUN] Would create $cron_file with backup, SSL renewal, prune, and health check jobs"
  fi

  info "Cron jobs configured"
}

# ─── 10. Clone Repository & Setup .env ──────────────────────────────────
setup_repository() {
  banner "10. Cloning repository & setting up .env"

  if [[ -d "$DEPLOY_HOME/.git" ]] || [[ -d "$DEPLOY_HOME/docker-compose.prod.yml" ]]; then
    info "Repository already cloned at $DEPLOY_HOME"
  else
    log "Cloning repository..."
    if $DRY_RUN; then
      log "[DRY-RUN] git clone $REPO_URL $DEPLOY_HOME"
    else
      if [[ "$REPO_URL" == *"your-org"* ]]; then
        warn "REPO_URL not configured — set REPO_URL environment variable"
        warn "Skipping clone. You can manually: git clone <your-repo> $DEPLOY_HOME"
      else
        git clone "$REPO_URL" "$DEPLOY_HOME" 2>&1 || warn "Clone failed — you may need to set up SSH keys"
      fi
    fi
  fi

  # Create .env from example
  local env_example="$DEPLOY_HOME/.env.prod.example"
  local env_file="$DEPLOY_HOME/.env"

  if [[ -f "$env_file" ]]; then
    info ".env already exists — not overwriting"
  elif [[ -f "$env_example" ]]; then
    log "Creating .env from .env.prod.example..."
    if ! $DRY_RUN; then
      cp "$env_example" "$env_file"
      chmod 600 "$env_file"
      chown "$DEPLOY_USER:$DEPLOY_USER" "$env_file"
    fi
    info ".env created from example"
    warn "Edit $env_file with your production values!"
  else
    warn "No .env.prod.example found — create .env manually"
  fi

  # Set ownership
  run_cmd "chown -R $DEPLOY_USER:$DEPLOY_USER $DEPLOY_HOME"

  # Make scripts executable
  if [[ -d "$DEPLOY_HOME/docker/scripts" ]]; then
    run_cmd "chmod +x $DEPLOY_HOME/docker/scripts/*.sh"
    info "Scripts marked executable"
  fi
}

# ─── System optimizations ───────────────────────────────────────────────
optimize_system() {
  banner "System Optimizations"

  log "Applying sysctl optimizations..."
  if ! $DRY_RUN; then
    # File descriptors
    if ! grep -q "fs.file-max" /etc/sysctl.conf; then
      cat >> /etc/sysctl.conf << 'SYSCTL'

# Call Me — System Optimizations
fs.file-max = 65535
net.core.somaxconn = 65535
net.ipv4.tcp_max_syn_backlog = 65535
net.ipv4.ip_local_port_range = 1024 65535
net.ipv4.tcp_tw_reuse = 1
net.ipv4.tcp_fin_timeout = 15
SYSCTL
      sysctl -p 2>/dev/null || true
    fi

    # Security: disable password SSH (user should verify first)
    # warn "Consider disabling password authentication in /etc/ssh/sshd_config"
  fi

  info "System optimizations applied"
}

# ─── Print Summary ──────────────────────────────────────────────────────
print_summary() {
  banner "Server Setup Summary"

  echo -e "  ${BOLD}Deploy User:${NC}    $DEPLOY_USER"
  echo -e "  ${BOLD}Deploy Home:${NC}    $DEPLOY_HOME"
  echo -e "  ${BOLD}Backup Dir:${NC}     $BACKUP_DIR"
  echo -e "  ${BOLD}Log Dir:${NC}        $LOG_DIR"
  echo -e "  ${BOLD}Swap:${NC}           $SWAP_SIZE"
  echo ""

  if ! $DRY_RUN; then
    echo -e "${BOLD}Docker:${NC}         $(docker --version 2>/dev/null || echo 'not installed')"
    echo -e "${BOLD}Compose:${NC}        $(docker compose version 2>/dev/null || echo 'not installed')"
    echo ""
  fi

  echo -e "${YELLOW}${BOLD}Next steps:${NC}"
  echo ""
  echo "  1. Add SSH keys:    $DEPLOY_HOME/.ssh/authorized_keys"
  echo "  2. Edit .env:       $DEPLOY_HOME/.env"
  echo "  3. Generate keys:   $DEPLOY_HOME/docker/scripts/generate-keys.sh"
  echo "  4. Setup SSL:       $DEPLOY_HOME/docker/scripts/setup-ssl.sh"
  echo "  5. Deploy:          $DEPLOY_HOME/docker/scripts/deploy.sh"
  echo ""
  echo "  Switch to deploy user: sudo -u $DEPLOY_USER -i"
  echo ""
}

# ─── Main ───────────────────────────────────────────────────────────────────
main() {
  while [[ $# -gt 0 ]]; do
    case "$1" in
      --dry-run)  DRY_RUN=true; shift ;;
      --help|-h)  usage ;;
      *)          fail "Unknown option: $1 (use --help)" ;;
    esac
  done

  banner "Call Me — Server Setup $(if $DRY_RUN; then echo '[DRY-RUN]'; fi)"

  if ! $DRY_RUN; then
    check_root
  fi

  detect_os

  install_docker
  install_certbot
  create_deploy_user
  create_directories
  configure_firewall
  configure_fail2ban
  setup_log_rotation
  setup_swap
  setup_cron_jobs
  setup_repository
  optimize_system
  print_summary

  info "Server setup complete!"
}

main "$@"
