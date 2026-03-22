# Call Me — Docker Configuration

> Docker Compose setup for development and production environments.

## Quick Start

```bash
# Development
docker compose -f docker-compose.yml -f docker-compose.dev.yml up -d

# Production
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d
```

## Documentation

See [docs/09-DOCKER-DEPLOYMENT.md](../docs/09-DOCKER-DEPLOYMENT.md) for full Docker & deployment guide.

## Services

| Service | Port | Description |
|---------|------|-------------|
| callme-front | 3000 | Web Store (Next.js) |
| callme-dashboard | 3001 | Admin Dashboard (Next.js) |
| callme-pos | 3002 | POS (Next.js) |
| callme-api | 8080 | Backend API (Laravel 12) |
| callme-auth | 8000 | Auth Service (Go) |
| postgres-main | 5432 | Main Database |
| postgres-auth | 5433 | Auth Database |
| redis | 6379 | Cache / Queue |
| nats | 4222 | Message Broker |
| reverb | 8085 | WebSocket Server |
| pgadmin | 5050 | Database GUI |
| portainer | 9443 | Docker GUI |
| mailhog | 8025 | Mail Catcher (dev) |
