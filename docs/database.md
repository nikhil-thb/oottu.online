# Database Schema Documentation

PostgreSQL 16 with PostGIS 3.4 managed through Prisma ORM (`backend/prisma/schema.prisma`).

## Tables

| Table | Purpose |
| --- | --- |
| `roles` | `CONTRIBUTOR` and `ADMIN` roles |
| `users` | Contributor/admin accounts (soft delete, `token_version` revocation, never publicly exposes email) |
| `organisations` / `organisation_members` | Temples, trusts, Gurudwaras, NGOs hosting one or more food locations |
| `categories` | Food distribution categories (Annadanam, Langar, Bhandara, NGO, Community Kitchen, etc.) |
| `states` / `districts` / `cities` | All 28 Indian states, 8 union territories, and expandable districts/cities |
| `listing_locations` | Physical address, PIN code, lat/lng, and PostGIS `geo_point geography(Point, 4326)` with GiST index |
| `listings` | Core listing record, status lifecycle, verification metadata, privacy flag (`show_contact_phone`), duplicate link |
| `listing_schedules` | Decoupled schedule rules (`ONE_TIME`, `DAILY`, `WEEKDAYS`, `WEEKLY`, `CUSTOM`) in `Asia/Kolkata` |
| `listing_exceptions` | Date-specific overrides (`CANCELLED`, `COMPLETED`, `EXTRA`) |
| `listing_reports` | Community inaccuracy/spam/closed reports |
| `listing_confirmations` | Audit trail of contributor/admin reconfirmations |
| `listing_images` | Optimised WebP photo references |
| `audit_logs` | Administrative and security actions |
| `analytics_summaries` | Daily privacy-conscious aggregate metrics |

## PostGIS Trigger

A database trigger (`trg_sync_listing_location_geo_point`) automatically computes `geo_point = ST_SetSRID(ST_MakePoint(longitude, latitude), 4326)::geography` whenever a location is inserted or coordinates change.

## Migrations & Seed

```bash
# Apply migrations
docker compose exec backend ./node_modules/.bin/prisma migrate deploy

# Seed reference data (zero fake listings)
docker compose exec backend node dist/database/seed-runner.js
```
