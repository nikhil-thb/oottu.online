# API Documentation

Interactive OpenAPI / Swagger UI is served at: `http://localhost/api/docs`.

Base prefix: `/api/v1`.

## Public Endpoints (No Auth Required)

- `GET /health` — Service & DB health check
- `GET /listings` — Paginated search (`q`, `state`, `district`, `city`, `locality`, `pinCode`, `category`, `type`, `date`, `time`, `today`, `daily`, `verifiedOnly`, `lat`, `lng`, `radiusKm`, `sort`, `page`, `limit`)
- `GET /listings/homepage` — Aggregated homepage data (today, daily, recent, categories, popular cities, states)
- `GET /listings/sitemap-data` — Only active indexable URLs
- `GET /listings/parse-maps-url?url=...` — Extract lat/lng from a pasted Google Maps link
- `GET /listings/:slug` — Full public listing detail (never exposes email; hides phone unless opted in)
- `POST /listings/:id/map-click` — Anonymous map navigation click counter
- `POST /listings/:listingId/reports` — Report inaccurate, closed, paid, duplicate, or spam listing
- `GET /categories` — Active categories
- `GET /locations/states`, `/locations/districts`, `/locations/cities` and `:slug` detail endpoints

## Authentication Endpoints

- `POST /auth/register` — Register contributor account (HTTP-only session cookie)
- `POST /auth/login` — Email/password login
- `POST /auth/logout` — Clear session cookie
- `GET /auth/me` — Current user
- `GET /auth/providers` — Enabled auth providers (`email`, `google`)
- `GET /auth/google` & `/auth/google/callback` — Optional Google OAuth

## Contributor Endpoints (Authenticated)

- `GET /users/me`, `PATCH /users/me`, `DELETE /users/me` (anonymising self-deletion)
- `GET /listings/mine`
- `POST /listings`
- `PATCH /listings/:id` (owner or admin only)
- `DELETE /listings/:id` (owner or admin only)
- `POST /listings/:id/confirm`
- `POST /listings/:id/exceptions`
- `POST /listings/:id/extend`
- `POST /uploads/listings/:listingId/image` (multipart WebP upload)

## Admin Endpoints (`ADMIN` role required)

- `GET /admin/overview`
- `GET /admin/listings`, `PATCH /admin/listings/:id/moderate`
- `GET /admin/reports`, `PATCH /admin/reports/:id`
- `GET /admin/users`, `PATCH /admin/users/:id`
- `GET /admin/categories`, `POST /admin/categories`, `PATCH /admin/categories/:id`
- `GET /admin/analytics`
