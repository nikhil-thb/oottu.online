# Docker Deployment Guide

## Environment Variables

Copy `.env.example` to `.env`. Required production values:

- `NEXT_PUBLIC_SITE_NAME`, `NEXT_PUBLIC_SITE_TAGLINE`, `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_CONTACT_EMAIL`
- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`
- `JWT_SECRET` (generate with `openssl rand -hex 32`)
- `COOKIE_SECURE=true` (when served over HTTPS)
- `CORS_ORIGINS=https://your-domain.example`
- Optional: `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` (only to create initial admin account)
- Optional: `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`, `GOOGLE_CALLBACK_URL`
- Optional: `UPLOAD_STORAGE_DRIVER=s3` + Cloudflare R2 credentials

## Commands

```bash
# Development
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build

# Production build & start
docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build

# Check container status
docker compose ps

# Follow logs
docker compose logs -f backend frontend reverse-proxy

# Restart a single service
docker compose restart backend

# Stop without deleting database volume
docker compose down
```

## Enabling HTTPS

Mount TLS certificates (`fullchain.pem` and `privkey.pem`) to `/etc/nginx/certs/` and switch the Nginx volume mount in `docker-compose.prod.yml` to `./infrastructure/nginx/nginx.prod.conf:/etc/nginx/conf.d/default.conf:ro` (or place Cloudflare Proxy / Caddy TLS termination in front).
