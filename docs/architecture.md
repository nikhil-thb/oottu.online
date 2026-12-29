# Architecture Overview

Oottu (`oottu.online`) runs as a single Docker Compose stack with four containers on an internal bridge network:

1. **reverse-proxy (`nginx:1.27-alpine`)** — Only public entrypoint (ports 80/443). Handles gzip compression, security headers, static asset cache headers, and routes `/api/v1/` and `/api/docs` to `backend` and all other paths to `frontend`.
2. **frontend (`Next.js 15 App Router`)** — React Server Components by default for fast mobile FCP and minimal JS payload. Client Components are restricted to interactive forms, the search geolocation trigger, language selector, optional on-demand map toggle, and report/moderation tables.
3. **backend (`NestJS 10`)** — Modular REST API with DTO validation (`class-validator`), rate limiting (`@nestjs/throttler`), Helmet security headers, cookie + Bearer JWT authentication, server-side RBAC, PostGIS radius search, WebP image processing (`sharp`), and idempotent `@nestjs/schedule` cron jobs.
4. **database (`postgis/postgis:16-3.4-alpine`)** — PostgreSQL 16 with PostGIS geography extension (`SRID 4326`) persisted on the `postgres_data` Docker volume.

## Design Choices

- **No Redis/message queues** — Hourly one-time expiry, daily reconfirmation flagging, and daily analytics snapshots run directly in NestJS via `@nestjs/schedule` with idempotent DB updates.
- **No paid map APIs** — Navigation uses universal Google Maps links (`https://www.google.com/maps/search/?api=1&query=LAT,LNG`). Map previews use an on-demand OpenStreetMap iframe that loads only when clicked.
- **Zero hardcoded branding/domain** — All branding, URLs, ads, analytics, and contact info flow from environment variables.
