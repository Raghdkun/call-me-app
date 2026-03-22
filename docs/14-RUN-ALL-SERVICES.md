# 14 — Run All Services

> Quick-start guide to get the entire Call Me platform running locally.

## Prerequisites

| Tool              | Version  |
|-------------------|----------|
| Docker Desktop    | ≥ 29.x   |
| Node.js           | ≥ 22.x   |
| pnpm              | ≥ 10.x   |
| Go                | ≥ 1.25   |

---

## 1. Stop Local PostgreSQL & Redis (if running)

Docker containers need ports 5434, 5433, 6379. Stop local services to avoid conflicts:

```bash
brew services stop postgresql@14
brew services stop redis
```

## 2. Start Docker Desktop

```bash
open -a "Docker Desktop"
```

Wait until the Docker daemon is ready:

```bash
docker info 2>&1 | grep "Server Version"
# Should output: Server Version: 29.x.x
```

## 3. Create Root `.env` (first time only)

```bash
cd /Volumes/Rag/Works/CallMe/Repos/call-me-app
cp .env.example .env
```

Edit `.env` and set `DB_MAIN_PORT=5434` to avoid conflicts with any local PostgreSQL:

```dotenv
DB_MAIN_PORT=5434
```

## 4. Start Infrastructure (Docker)

```bash
docker compose up -d postgres-main postgres-auth redis nats mailhog
```

Wait for health checks to pass:

```bash
docker compose ps --format "table {{.Name}}\t{{.Status}}"
```

Expected output — all services **healthy**:

```
NAME                   STATUS
callme-mailhog         Up (running)
callme-nats            Up (healthy)
callme-postgres-auth   Up (healthy)
callme-postgres-main   Up (healthy)
callme-redis           Up (healthy)
```

## 5. Start Auth Service (Docker)

```bash
docker compose up -d auth-service
```

Verify:

```bash
curl -s http://localhost:8000/health
# {"service":"callme-auth","status":"ok","time":"..."}
```

## 6. Start Next.js Apps (native)

Open **three separate terminals** and run one command in each:

### Storefront (port 3000)

```bash
cd callme-front && pnpm dev --port 3000
```

### Dashboard (port 3001)

```bash
cd callme-dashboard && pnpm dev --port 3001
```

### POS (port 3002)

```bash
cd callme-pos && pnpm dev --port 3002
```

## 7. Verify Everything

```bash
# Auth API
curl -s -o /dev/null -w "auth: %{http_code}\n" http://locaxlhost:8000/health

# Storefront
curl -s -o /dev/null -w "front: %{http_code}\n" http:x//localhost:3000

# Dashboard
curl -s -o /dev/null -w "dashboard: %{http_code}\n" http://localhost:3001

# POS
curl -s -o /dev/null -w "pos: %{http_code}\n" http://localhost:3002

# MailHog
curl -s -o /dev/null -w "mailhog: %{http_code}\n" http://localhost:8025
```

Expected: `auth: 200`, others `200` or `307` (locale redirect).

---

## Service Map

| Service            | URL                     | Type         |
|--------------------|-------------------------|--------------|
| Storefront         | http://localhost:3000    | Next.js      |
| Dashboard          | http://localhost:3001    | Next.js      |
| POS                | http://localhost:3002    | Next.js      |
| Auth API           | http://localhost:8000    | Go (Docker)  |
| MailHog UI         | http://localhost:8025    | Docker       |
| PostgreSQL Main    | localhost:5434           | Docker       |
| PostgreSQL Auth    | localhost:5433           | Docker       |
| Redis              | localhost:6379           | Docker       |
| NATS               | localhost:4222           | Docker       |
| NATS Monitor       | http://localhost:8222    | Docker       |

---

## Shutdown

### Stop Next.js apps

Press `Ctrl+C` in each terminal.

### Stop all Docker services

```bash
docker compose down
```

### Restart local PostgreSQL & Redis (if needed)

```bash
brew services start postgresql@14
brew services start redis
```
