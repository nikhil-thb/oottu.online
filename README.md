# Oottu (oottu.online) — India-wide Free Food & Annadanam Discovery Platform

> **Find a meal. Share a location. Help someone.**

Oottu (`https://oottu.online`) is a free, lightweight, mobile-first, SEO-friendly public utility that helps people across India discover free meals, Annadanam, Gurudwara Langar, Bhandara, community kitchens, and NGO food distribution services — **with no login required for searchers**.

> Branding is centrally configurable: update `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_DOMAIN`, `NEXT_PUBLIC_SITE_TAGLINE`, `NEXT_PUBLIC_SITE_URL`, and `NEXT_PUBLIC_CONTACT_EMAIL` in `.env` without modifying application code.

## Tech Stack

- **Frontend:** Next.js 15 (App Router, RSC-first), TypeScript, Tailwind CSS
- **Backend:** NestJS 10, TypeScript, REST API, Swagger/OpenAPI (`/api/docs`)
- **Database:** PostgreSQL 16 + PostGIS 3.4 + Prisma ORM
- **Infrastructure:** Docker, Docker Compose, Nginx reverse proxy
- **Maps:** Universal Google Maps URLs (zero paid map APIs) + optional on-demand OpenStreetMap preview
- **Storage:** Local Docker volume (default) or Cloudflare R2 / S3-compatible object storage

## Quick Start (Docker Compose)

1. Copy environment template:
   ```bash
   cp .env.example .env
   ```
   Update `POSTGRES_PASSWORD`, `JWT_SECRET`, and optionally set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` to bootstrap an administrator account.

2. **Development:**
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
   ```

3. **Production:**
   ```bash
   docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
   ```

4. Access:
   - Website: `http://localhost`
   - API Health: `http://localhost/api/v1/health`
   - Swagger API Docs: `http://localhost/api/docs`

## Essential Operations

```bash
# View logs
docker compose logs -f

# Apply database migrations
docker compose exec backend ./node_modules/.bin/prisma migrate deploy

# Run reference seed (roles, categories, Indian states/UTs — zero fake listings)
docker compose exec backend node dist/database/seed-runner.js

# Backup PostgreSQL
./infrastructure/scripts/backup.sh

# Restore PostgreSQL
./infrastructure/scripts/restore.sh infrastructure/backups/annamap_YYYYMMDD_HHMMSS.sql.gz

# Update & rebuild
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

## Documentation

- [Architecture](docs/architecture.md)
- [Database Schema](docs/database.md)
- [API Reference](docs/api.md)
- [Deployment & Docker Guide](docs/deployment.md)
- [Maintenance & Troubleshooting](docs/maintenance.md)
- [AdSense Integration Guide](docs/adsense.md)
