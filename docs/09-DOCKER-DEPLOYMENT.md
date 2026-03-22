# Call Me — Docker & Deployment

> **Version:** 1.0.0  
> **Last Updated:** 2026-03-03

---

## Table of Contents

1. [Overview](#overview)
2. [Development Environment](#development-environment)
3. [Docker Services](#docker-services)
4. [Docker Compose — Development](#docker-compose--development)
5. [Docker Compose — Production](#docker-compose--production)
6. [Dockerfiles](#dockerfiles)
7. [Nginx Configuration](#nginx-configuration)
8. [SSL & Domain Setup](#ssl--domain-setup)
9. [Portainer Setup](#portainer-setup)
10. [pgAdmin Setup](#pgadmin-setup)
11. [CI/CD Pipeline](#cicd-pipeline)
12. [VPS Deployment Guide](#vps-deployment-guide)
13. [Monitoring & Logging](#monitoring--logging)
14. [Backup Strategy](#backup-strategy)
15. [Implementation Tasks](#implementation-tasks)

---

## Overview

All services are containerized with Docker and orchestrated via Docker Compose. Two compose configurations:

- **Development:** Hot reload, debug tools, exposed ports, MailHog
- **Production:** Optimized builds, Nginx reverse proxy, SSL, restricted access

---

## Development Environment

### Prerequisites

- Docker Desktop 4.x+
- Docker Compose v2
- Node.js 20+ (for local frontend dev outside Docker)
- Flutter SDK 3.x (for mobile dev)
- Go 1.22+ (for auth service dev)
- PHP 8.3+ / Composer (for backend dev)

### Quick Start

```bash
# Clone repository
git clone https://github.com/callme/call-me-app.git
cd call-me-app

# Copy environment files
cp .env.example .env
cp callme-backend/.env.example callme-backend/.env
cp callme-auth/.env.example callme-auth/.env

# Start all services
docker compose up -d

# Run migrations
docker compose exec backend php artisan migrate --seed
docker compose exec auth-service ./migrate

# Access services
# Web Store:     http://localhost:3000
# Dashboard:     http://localhost:3001
# POS:           http://localhost:3002
# Backend API:   http://localhost:8080
# Auth Service:  http://localhost:8000
# pgAdmin:       http://localhost:5050
# Portainer:     https://localhost:9443
# MailHog:       http://localhost:8025
# NATS Monitor:  http://localhost:8222
```

---

## Docker Services

| Service | Image/Build | Port (Dev) | Port (Prod) | Description |
|---------|-------------|:----------:|:-----------:|-------------|
| `frontend` | Node 20 Alpine | 3000 | — | Next.js web store |
| `dashboard` | Node 20 Alpine | 3001 | — | Admin dashboard |
| `pos` | Node 20 Alpine | 3002 | — | POS application |
| `backend` | PHP 8.3 FPM | 8080 | — | Laravel API |
| `auth-service` | Go Alpine | 8000 | — | Auth microservice |
| `reverb` | PHP 8.3 CLI | 8085 | — | Laravel Reverb WebSocket |
| `queue-worker` | PHP 8.3 CLI | — | — | Laravel queue worker |
| `scheduler` | PHP 8.3 CLI | — | — | Laravel scheduler |
| `postgres-main` | PostgreSQL 16 | 5432 | — | Main database |
| `postgres-auth` | PostgreSQL 16 | 5433 | — | Auth database |
| `redis` | Redis 7 Alpine | 6379 | — | Cache, sessions, queues |
| `nats` | NATS 2 | 4222 / 8222 | 4222 | Message broker |
| `nginx` | Nginx Alpine | 80 / 443 | 80 / 443 | Reverse proxy (prod) |
| `pgadmin` | pgAdmin 4 | 5050 | 5050 | DB management |
| `portainer` | Portainer CE | 9443 | 9443 | Container management |
| `mailhog` | MailHog | 8025 | — | Email testing (dev only) |

---

## Docker Compose — Development

```yaml
# docker-compose.yml

name: callme

services:
  # ─────────────────── DATABASES ───────────────────
  postgres-main:
    image: postgres:16-alpine
    container_name: callme-postgres-main
    restart: unless-stopped
    environment:
      POSTGRES_DB: callme_main
      POSTGRES_USER: ${DB_MAIN_USER:-callme}
      POSTGRES_PASSWORD: ${DB_MAIN_PASSWORD:-secret}
    volumes:
      - postgres-main-data:/var/lib/postgresql/data
      - ./docker/postgres/init-main.sql:/docker-entrypoint-initdb.d/init.sql
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U callme -d callme_main"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - callme-network

  postgres-auth:
    image: postgres:16-alpine
    container_name: callme-postgres-auth
    restart: unless-stopped
    environment:
      POSTGRES_DB: callme_auth
      POSTGRES_USER: ${DB_AUTH_USER:-callme_auth}
      POSTGRES_PASSWORD: ${DB_AUTH_PASSWORD:-secret}
    volumes:
      - postgres-auth-data:/var/lib/postgresql/data
    ports:
      - "5433:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U callme_auth -d callme_auth"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - callme-network

  redis:
    image: redis:7-alpine
    container_name: callme-redis
    restart: unless-stopped
    command: redis-server --requirepass ${REDIS_PASSWORD:-secret} --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis-data:/data
    ports:
      - "6379:6379"
    healthcheck:
      test: ["CMD", "redis-cli", "-a", "${REDIS_PASSWORD:-secret}", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - callme-network

  nats:
    image: nats:2-alpine
    container_name: callme-nats
    restart: unless-stopped
    command: ["--js", "--sd", "/data", "-m", "8222"]
    volumes:
      - nats-data:/data
    ports:
      - "4222:4222"
      - "8222:8222"
    healthcheck:
      test: ["CMD", "wget", "--spider", "-q", "http://localhost:8222/healthz"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - callme-network

  # ─────────────────── BACKEND ───────────────────
  backend:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: development
    container_name: callme-backend
    restart: unless-stopped
    environment:
      APP_ENV: local
      APP_DEBUG: "true"
      APP_URL: http://localhost:8080
      DB_CONNECTION: pgsql
      DB_HOST: postgres-main
      DB_PORT: 5432
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER:-callme}
      DB_PASSWORD: ${DB_MAIN_PASSWORD:-secret}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD:-secret}
      NATS_URL: nats://nats:4222
      AUTH_SERVICE_URL: http://auth-service:8000
      REVERB_HOST: 0.0.0.0
      REVERB_PORT: 8085
      MAIL_MAILER: smtp
      MAIL_HOST: mailhog
      MAIL_PORT: 1025
    volumes:
      - ./callme-backend:/var/www/html
      - backend-vendor:/var/www/html/vendor
    ports:
      - "8080:8080"
    depends_on:
      postgres-main:
        condition: service_healthy
      redis:
        condition: service_healthy
      nats:
        condition: service_healthy
    networks:
      - callme-network

  reverb:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: development
    container_name: callme-reverb
    restart: unless-stopped
    command: php artisan reverb:start --host=0.0.0.0 --port=8085
    environment:
      APP_ENV: local
      DB_HOST: postgres-main
      DB_PORT: 5432
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER:-callme}
      DB_PASSWORD: ${DB_MAIN_PASSWORD:-secret}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD:-secret}
    volumes:
      - ./callme-backend:/var/www/html
    ports:
      - "8085:8085"
    depends_on:
      - backend
    networks:
      - callme-network

  queue-worker:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: development
    container_name: callme-queue-worker
    restart: unless-stopped
    command: php artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
    environment:
      APP_ENV: local
      DB_HOST: postgres-main
      DB_PORT: 5432
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER:-callme}
      DB_PASSWORD: ${DB_MAIN_PASSWORD:-secret}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD:-secret}
      NATS_URL: nats://nats:4222
    volumes:
      - ./callme-backend:/var/www/html
    depends_on:
      - backend
    networks:
      - callme-network

  scheduler:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: development
    container_name: callme-scheduler
    restart: unless-stopped
    command: >
      sh -c "while true; do php artisan schedule:run --verbose --no-interaction; sleep 60; done"
    environment:
      APP_ENV: local
      DB_HOST: postgres-main
      DB_PORT: 5432
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER:-callme}
      DB_PASSWORD: ${DB_MAIN_PASSWORD:-secret}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD:-secret}
    volumes:
      - ./callme-backend:/var/www/html
    depends_on:
      - backend
    networks:
      - callme-network

  # ─────────────────── AUTH ───────────────────
  auth-service:
    build:
      context: ./callme-auth
      dockerfile: Dockerfile
      target: development
    container_name: callme-auth
    restart: unless-stopped
    environment:
      PORT: "8000"
      DB_HOST: postgres-auth
      DB_PORT: "5432"
      DB_NAME: callme_auth
      DB_USER: ${DB_AUTH_USER:-callme_auth}
      DB_PASSWORD: ${DB_AUTH_PASSWORD:-secret}
      REDIS_URL: redis://:${REDIS_PASSWORD:-secret}@redis:6379/4
      NATS_URL: nats://nats:4222
      JWT_PRIVATE_KEY_PATH: /keys/private.pem
      JWT_PUBLIC_KEY_PATH: /keys/public.pem
      JWT_ACCESS_TOKEN_TTL: "15m"
      JWT_REFRESH_TOKEN_TTL: "7d"
    volumes:
      - ./callme-auth:/app
      - ./docker/keys:/keys:ro
    ports:
      - "8000:8000"
    depends_on:
      postgres-auth:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - callme-network

  # ─────────────────── FRONTENDS ───────────────────
  frontend:
    build:
      context: ./callme-front
      dockerfile: Dockerfile
      target: development
    container_name: callme-frontend
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8080/api
      NEXT_PUBLIC_AUTH_URL: http://localhost:8000
      NEXT_PUBLIC_WS_HOST: localhost
      NEXT_PUBLIC_WS_PORT: "8085"
    volumes:
      - ./callme-front:/app
      - frontend-node-modules:/app/node_modules
    ports:
      - "3000:3000"
    depends_on:
      - backend
    networks:
      - callme-network

  dashboard:
    build:
      context: ./callme-dashboard
      dockerfile: Dockerfile
      target: development
    container_name: callme-dashboard
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8080/api
      NEXT_PUBLIC_AUTH_URL: http://localhost:8000
      NEXT_PUBLIC_WS_HOST: localhost
      NEXT_PUBLIC_WS_PORT: "8085"
    volumes:
      - ./callme-dashboard:/app
      - dashboard-node-modules:/app/node_modules
    ports:
      - "3001:3000"
    depends_on:
      - backend
    networks:
      - callme-network

  pos:
    build:
      context: ./callme-pos
      dockerfile: Dockerfile
      target: development
    container_name: callme-pos
    restart: unless-stopped
    environment:
      NEXT_PUBLIC_API_URL: http://localhost:8080/api
      NEXT_PUBLIC_AUTH_URL: http://localhost:8000
      NEXT_PUBLIC_WS_HOST: localhost
      NEXT_PUBLIC_WS_PORT: "8085"
    volumes:
      - ./callme-pos:/app
      - pos-node-modules:/app/node_modules
    ports:
      - "3002:3000"
    depends_on:
      - backend
    networks:
      - callme-network

  # ─────────────────── TOOLS ───────────────────
  pgadmin:
    image: dpage/pgadmin4:latest
    container_name: callme-pgadmin
    restart: unless-stopped
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL:-admin@callme.com}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD:-admin}
      PGADMIN_CONFIG_SERVER_MODE: "False"
    volumes:
      - pgadmin-data:/var/lib/pgadmin
      - ./docker/pgadmin/servers.json:/pgadmin4/servers.json
    ports:
      - "5050:80"
    depends_on:
      - postgres-main
      - postgres-auth
    networks:
      - callme-network

  portainer:
    image: portainer/portainer-ce:latest
    container_name: callme-portainer
    restart: unless-stopped
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - portainer-data:/data
    ports:
      - "9443:9443"
    networks:
      - callme-network

  mailhog:
    image: mailhog/mailhog:latest
    container_name: callme-mailhog
    restart: unless-stopped
    ports:
      - "1025:1025"
      - "8025:8025"
    networks:
      - callme-network

volumes:
  postgres-main-data:
  postgres-auth-data:
  redis-data:
  nats-data:
  backend-vendor:
  frontend-node-modules:
  dashboard-node-modules:
  pos-node-modules:
  pgadmin-data:
  portainer-data:

networks:
  callme-network:
    driver: bridge
    ipam:
      config:
        - subnet: 172.20.0.0/16
```

---

## Docker Compose — Production

```yaml
# docker-compose.prod.yml

name: callme-prod

services:
  postgres-main:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_DB: callme_main
      POSTGRES_USER: ${DB_MAIN_USER}
      POSTGRES_PASSWORD: ${DB_MAIN_PASSWORD}
    volumes:
      - postgres-main-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_MAIN_USER} -d callme_main"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - internal

  postgres-auth:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_DB: callme_auth
      POSTGRES_USER: ${DB_AUTH_USER}
      POSTGRES_PASSWORD: ${DB_AUTH_PASSWORD}
    volumes:
      - postgres-auth-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U ${DB_AUTH_USER} -d callme_auth"]
      interval: 10s
      timeout: 5s
      retries: 5
    networks:
      - internal

  redis:
    image: redis:7-alpine
    restart: always
    command: redis-server --requirepass ${REDIS_PASSWORD} --maxmemory 512mb --maxmemory-policy allkeys-lru
    volumes:
      - redis-data:/data
    networks:
      - internal

  nats:
    image: nats:2-alpine
    restart: always
    command: ["--js", "--sd", "/data"]
    volumes:
      - nats-data:/data
    networks:
      - internal

  backend:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: production
    restart: always
    environment:
      APP_ENV: production
      APP_DEBUG: "false"
      APP_URL: https://${DOMAIN}
      DB_HOST: postgres-main
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER}
      DB_PASSWORD: ${DB_MAIN_PASSWORD}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD}
      NATS_URL: nats://nats:4222
      AUTH_SERVICE_URL: http://auth-service:8000
    depends_on:
      postgres-main:
        condition: service_healthy
      redis:
        condition: service_healthy
    networks:
      - internal

  reverb:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: production
    restart: always
    command: php artisan reverb:start --host=0.0.0.0 --port=8085
    environment:
      APP_ENV: production
      DB_HOST: postgres-main
      DB_DATABASE: callme_main
      DB_USERNAME: ${DB_MAIN_USER}
      DB_PASSWORD: ${DB_MAIN_PASSWORD}
      REDIS_HOST: redis
      REDIS_PASSWORD: ${REDIS_PASSWORD}
    depends_on:
      - backend
    networks:
      - internal

  queue-worker:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: production
    restart: always
    command: php artisan queue:work redis --sleep=3 --tries=3 --max-time=3600
    deploy:
      replicas: 2
    depends_on:
      - backend
    networks:
      - internal

  scheduler:
    build:
      context: ./callme-backend
      dockerfile: Dockerfile
      target: production
    restart: always
    command: >
      sh -c "while true; do php artisan schedule:run --verbose --no-interaction; sleep 60; done"
    depends_on:
      - backend
    networks:
      - internal

  auth-service:
    build:
      context: ./callme-auth
      dockerfile: Dockerfile
      target: production
    restart: always
    environment:
      PORT: "8000"
      DB_HOST: postgres-auth
      DB_NAME: callme_auth
      DB_USER: ${DB_AUTH_USER}
      DB_PASSWORD: ${DB_AUTH_PASSWORD}
      REDIS_URL: redis://:${REDIS_PASSWORD}@redis:6379/4
      NATS_URL: nats://nats:4222
      JWT_ACCESS_TOKEN_TTL: "15m"
      JWT_REFRESH_TOKEN_TTL: "7d"
    depends_on:
      postgres-auth:
        condition: service_healthy
    networks:
      - internal

  frontend:
    build:
      context: ./callme-front
      dockerfile: Dockerfile
      target: production
    restart: always
    networks:
      - internal

  dashboard:
    build:
      context: ./callme-dashboard
      dockerfile: Dockerfile
      target: production
    restart: always
    networks:
      - internal

  pos:
    build:
      context: ./callme-pos
      dockerfile: Dockerfile
      target: production
    restart: always
    networks:
      - internal

  nginx:
    image: nginx:alpine
    restart: always
    volumes:
      - ./docker/nginx/nginx.conf:/etc/nginx/nginx.conf:ro
      - ./docker/nginx/conf.d:/etc/nginx/conf.d:ro
      - ./docker/ssl:/etc/nginx/ssl:ro
      - ./callme-backend/public:/var/www/html/public:ro
    ports:
      - "80:80"
      - "443:443"
    depends_on:
      - frontend
      - dashboard
      - pos
      - backend
      - auth-service
      - reverb
    networks:
      - internal
      - external

  pgadmin:
    image: dpage/pgadmin4:latest
    restart: always
    environment:
      PGADMIN_DEFAULT_EMAIL: ${PGADMIN_EMAIL}
      PGADMIN_DEFAULT_PASSWORD: ${PGADMIN_PASSWORD}
    volumes:
      - pgadmin-data:/var/lib/pgadmin
    networks:
      - internal

  portainer:
    image: portainer/portainer-ce:latest
    restart: always
    volumes:
      - /var/run/docker.sock:/var/run/docker.sock
      - portainer-data:/data
    ports:
      - "9443:9443"
    networks:
      - external

volumes:
  postgres-main-data:
  postgres-auth-data:
  redis-data:
  nats-data:
  pgadmin-data:
  portainer-data:

networks:
  internal:
    driver: bridge
  external:
    driver: bridge
```

---

## Dockerfiles

### Next.js Apps (Frontend / Dashboard / POS)

```dockerfile
# callme-front/Dockerfile (same pattern for dashboard, pos)
FROM node:20-alpine AS base

# Install pnpm
RUN corepack enable && corepack prepare pnpm@latest --activate

# ─── Development ───
FROM base AS development
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install
COPY . .
EXPOSE 3000
CMD ["pnpm", "dev"]

# ─── Build ───
FROM base AS builder
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile
COPY . .
ENV NEXT_TELEMETRY_DISABLED=1
RUN pnpm build

# ─── Production ───
FROM base AS production
WORKDIR /app
ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
RUN addgroup --system --gid 1001 nodejs && \
    adduser --system --uid 1001 nextjs
COPY --from=builder /app/public ./public
COPY --from=builder --chown=nextjs:nodejs /app/.next/standalone ./
COPY --from=builder --chown=nextjs:nodejs /app/.next/static ./.next/static
USER nextjs
EXPOSE 3000
ENV PORT=3000
CMD ["node", "server.js"]
```

### Laravel Backend

```dockerfile
# callme-backend/Dockerfile
FROM php:8.3-fpm-alpine AS base

# Install extensions
RUN apk add --no-cache \
    postgresql-dev \
    libzip-dev \
    icu-dev \
    && docker-php-ext-install \
    pdo_pgsql \
    zip \
    intl \
    pcntl \
    bcmath \
    opcache

# Install Composer
COPY --from=composer:2 /usr/bin/composer /usr/bin/composer

# ─── Development ───
FROM base AS development
WORKDIR /var/www/html
RUN apk add --no-cache linux-headers && \
    pecl install xdebug && \
    docker-php-ext-enable xdebug
COPY . .
RUN composer install
EXPOSE 8080
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8080"]

# ─── Production ───
FROM base AS production
WORKDIR /var/www/html

# PHP production config
RUN mv "$PHP_INI_DIR/php.ini-production" "$PHP_INI_DIR/php.ini"
COPY docker/php/opcache.ini /usr/local/etc/php/conf.d/opcache.ini

COPY . .
RUN composer install --no-dev --optimize-autoloader --no-interaction && \
    php artisan config:cache && \
    php artisan route:cache && \
    php artisan view:cache && \
    chown -R www-data:www-data storage bootstrap/cache

USER www-data
EXPOSE 8080
CMD ["php", "artisan", "serve", "--host=0.0.0.0", "--port=8080"]
```

### Go Auth Service

```dockerfile
# callme-auth/Dockerfile
FROM golang:1.22-alpine AS base

# ─── Development ───
FROM base AS development
WORKDIR /app
RUN go install github.com/air-verse/air@latest
COPY go.mod go.sum ./
RUN go mod download
COPY . .
EXPOSE 8000
CMD ["air"]

# ─── Build ───
FROM base AS builder
WORKDIR /app
COPY go.mod go.sum ./
RUN go mod download
COPY . .
RUN CGO_ENABLED=0 GOOS=linux go build -ldflags="-w -s" -o auth-service ./cmd/server

# ─── Production ───
FROM alpine:3.19 AS production
RUN apk --no-cache add ca-certificates tzdata
WORKDIR /app
COPY --from=builder /app/auth-service .
COPY --from=builder /app/migrations ./migrations
RUN adduser -D -u 1001 appuser
USER appuser
EXPOSE 8000
CMD ["./auth-service"]
```

---

## Nginx Configuration

```nginx
# docker/nginx/conf.d/default.conf

# Upstream definitions
upstream frontend {
    server frontend:3000;
}
upstream dashboard {
    server dashboard:3000;
}
upstream pos {
    server pos:3000;
}
upstream backend {
    server backend:8080;
}
upstream auth_service {
    server auth-service:8000;
}
upstream reverb {
    server reverb:8085;
}

# HTTP → HTTPS redirect
server {
    listen 80;
    server_name _;
    return 301 https://$host$request_uri;
}

# Web Store
server {
    listen 443 ssl http2;
    server_name callme.com www.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    location / {
        proxy_pass http://frontend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# Dashboard
server {
    listen 443 ssl http2;
    server_name dashboard.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    location / {
        proxy_pass http://dashboard;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# POS
server {
    listen 443 ssl http2;
    server_name pos.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    location / {
        proxy_pass http://pos;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# API
server {
    listen 443 ssl http2;
    server_name api.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    client_max_body_size 50M;

    location / {
        proxy_pass http://backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }

    location /storage/ {
        alias /var/www/html/public/storage/;
        expires 30d;
        add_header Cache-Control "public, immutable";
    }
}

# Auth Service
server {
    listen 443 ssl http2;
    server_name auth.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    location / {
        proxy_pass http://auth_service;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

# WebSocket (Reverb)
server {
    listen 443 ssl http2;
    server_name ws.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;
    include /etc/nginx/conf.d/ssl-params.conf;

    location / {
        proxy_pass http://reverb;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_read_timeout 3600;
    }
}

# pgAdmin (restricted)
server {
    listen 443 ssl http2;
    server_name pgadmin.callme.com;

    ssl_certificate /etc/nginx/ssl/callme.com.crt;
    ssl_certificate_key /etc/nginx/ssl/callme.com.key;

    # IP whitelist
    allow 1.2.3.4;  # Admin IP
    deny all;

    location / {
        proxy_pass http://pgadmin:80;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

### SSL Params

```nginx
# docker/nginx/conf.d/ssl-params.conf
ssl_protocols TLSv1.2 TLSv1.3;
ssl_ciphers ECDHE-ECDSA-AES128-GCM-SHA256:ECDHE-RSA-AES128-GCM-SHA256:ECDHE-ECDSA-AES256-GCM-SHA384:ECDHE-RSA-AES256-GCM-SHA384;
ssl_prefer_server_ciphers off;
ssl_session_timeout 1d;
ssl_session_cache shared:SSL:10m;
ssl_session_tickets off;
ssl_stapling on;
ssl_stapling_verify on;
add_header Strict-Transport-Security "max-age=63072000" always;
add_header X-Frame-Options DENY;
add_header X-Content-Type-Options nosniff;
add_header X-XSS-Protection "1; mode=block";
```

---

## SSL & Domain Setup

### Domain Structure

| Subdomain | Service |
|-----------|---------|
| `callme.com` | Web Store |
| `dashboard.callme.com` | Admin Dashboard |
| `pos.callme.com` | POS Application |
| `api.callme.com` | Laravel API |
| `auth.callme.com` | Auth Service |
| `ws.callme.com` | WebSocket (Reverb) |
| `pgadmin.callme.com` | pgAdmin (IP restricted) |

### Let's Encrypt Setup

```bash
# Install certbot
sudo apt install certbot

# Wildcard certificate
sudo certbot certonly \
  --manual \
  --preferred-challenges dns \
  -d "callme.com" \
  -d "*.callme.com"

# Auto-renewal cron
echo "0 0 1 * * certbot renew --quiet && docker compose -f docker-compose.prod.yml restart nginx" | sudo crontab -
```

---

## Portainer Setup

### Access

- URL: `https://your-server-ip:9443`
- Create admin user on first access

### Recommended Configuration

1. Add environment → Docker → Connect local Docker socket
2. Create stacks from compose files
3. Set resource limits per container
4. Configure webhook for auto-deploy

---

## pgAdmin Setup

### Server Configuration

```json
// docker/pgadmin/servers.json
{
  "Servers": {
    "1": {
      "Name": "CallMe Main DB",
      "Group": "CallMe",
      "Host": "postgres-main",
      "Port": 5432,
      "MaintenanceDB": "callme_main",
      "Username": "callme",
      "SSLMode": "prefer"
    },
    "2": {
      "Name": "CallMe Auth DB",
      "Group": "CallMe",
      "Host": "postgres-auth",
      "Port": 5432,
      "MaintenanceDB": "callme_auth",
      "Username": "callme_auth",
      "SSLMode": "prefer"
    }
  }
}
```

---

## CI/CD Pipeline

### GitHub Actions — Build & Deploy

```yaml
# .github/workflows/deploy.yml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Run backend tests
        run: |
          docker compose -f docker-compose.test.yml up -d
          docker compose exec backend php artisan test
      - name: Run frontend tests
        run: |
          cd callme-front && pnpm install && pnpm test
      - name: Run auth tests
        run: |
          cd callme-auth && go test ./...

  deploy:
    needs: test
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - name: Deploy to VPS
        uses: appleboy/ssh-action@v1
        with:
          host: ${{ secrets.VPS_HOST }}
          username: ${{ secrets.VPS_USER }}
          key: ${{ secrets.VPS_SSH_KEY }}
          script: |
            cd /opt/callme
            git pull origin main
            docker compose -f docker-compose.prod.yml build
            docker compose -f docker-compose.prod.yml up -d
            docker compose exec backend php artisan migrate --force
            docker image prune -f
```

---

## VPS Deployment Guide

### 1. Server Requirements

- **OS:** Ubuntu 22.04 LTS
- **RAM:** 8GB minimum (16GB recommended)
- **CPU:** 4 cores minimum
- **Storage:** 100GB SSD
- **Bandwidth:** 1TB/month

### 2. Initial Server Setup

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Install Docker Compose v2
sudo apt install docker-compose-plugin

# Install other tools
sudo apt install -y git ufw fail2ban

# Configure firewall
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 9443/tcp
sudo ufw enable

# Configure fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. Deploy Application

```bash
# Clone repository
cd /opt
sudo git clone https://github.com/callme/call-me-app.git callme
cd callme

# Generate keys
mkdir -p docker/keys
openssl genrsa -out docker/keys/private.pem 4096
openssl rsa -in docker/keys/private.pem -pubout -out docker/keys/public.pem

# Setup environment
cp .env.prod.example .env
# Edit .env with production values

# Build and start
docker compose -f docker-compose.prod.yml up -d --build

# Run migrations
docker compose -f docker-compose.prod.yml exec backend php artisan migrate --seed --force
docker compose -f docker-compose.prod.yml exec auth-service ./migrate
```

---

## Monitoring & Logging

### Docker Logging

```yaml
# Logging config in docker-compose.prod.yml
logging:
  driver: "json-file"
  options:
    max-size: "10m"
    max-file: "3"
```

### Health Checks

```bash
# Check all services
docker compose -f docker-compose.prod.yml ps

# Check specific service logs
docker compose -f docker-compose.prod.yml logs -f backend --tail=100

# Health check endpoints
curl https://api.callme.com/health
curl https://auth.callme.com/health
```

### Recommended Monitoring Stack (Optional)

- **Prometheus:** Metrics collection
- **Grafana:** Dashboards
- **Loki:** Log aggregation
- **Alertmanager:** Alert notifications

---

## Backup Strategy

### Automated Backups

```bash
#!/bin/bash
# docker/scripts/backup.sh

BACKUP_DIR="/opt/backups/callme"
DATE=$(date +%Y%m%d_%H%M%S)

# Backup main database
docker compose exec -T postgres-main pg_dump -U callme callme_main | gzip > "$BACKUP_DIR/main_${DATE}.sql.gz"

# Backup auth database
docker compose exec -T postgres-auth pg_dump -U callme_auth callme_auth | gzip > "$BACKUP_DIR/auth_${DATE}.sql.gz"

# Backup uploads
tar -czf "$BACKUP_DIR/uploads_${DATE}.tar.gz" ./callme-backend/storage/app/public

# Retain last 30 days
find "$BACKUP_DIR" -name "*.gz" -mtime +30 -delete

echo "Backup completed: ${DATE}"
```

### Cron Schedule

```bash
# Daily at 3 AM
0 3 * * * /opt/callme/docker/scripts/backup.sh >> /var/log/callme-backup.log 2>&1
```

### Restore

```bash
# Restore main database
gunzip -c main_20260303_030000.sql.gz | docker compose exec -T postgres-main psql -U callme callme_main

# Restore auth database
gunzip -c auth_20260303_030000.sql.gz | docker compose exec -T postgres-auth psql -U callme_auth callme_auth
```

---

## Implementation Tasks

### Phase 1: Local Development Setup

- [ ] Create root `.env.example`
- [ ] Create `docker-compose.yml` (development)
- [ ] Dockerfile for Next.js apps (front, dashboard, pos)
- [ ] Dockerfile for Laravel backend
- [ ] Dockerfile for Go auth service
- [ ] PostgreSQL init scripts
- [ ] pgAdmin servers.json
- [ ] Generate JWT key pair script
- [ ] Test all services start correctly
- [ ] README with quick start guide

### Phase 2: Production Setup

- [ ] Create `docker-compose.prod.yml`
- [ ] Nginx configuration files
- [ ] SSL/Let's Encrypt (Sertbot) setup script
- [ ] Production Dockerfiles (multi-stage builds)
- [ ] PHP OPcache configuration
- [ ] Redis production configuration
- [ ] Environment variable documentation
- [ ] Security hardening (firewall, fail2ban)

### Phase 3: CI/CD

- [ ] GitHub Actions test workflow
- [ ] GitHub Actions deploy workflow
- [ ] Docker image tagging strategy
- [ ] Rollback procedure documentation
- [ ] Deploy scripts

### Phase 4: Monitoring & Maintenance

- [ ] Health check endpoints for all services
- [ ] Docker logging configuration
- [ ] Backup script
- [ ] Backup cron setup
- [ ] Restore procedure documentation
- [ ] Portainer configuration guide
- [ ] Monitoring stack (optional)
