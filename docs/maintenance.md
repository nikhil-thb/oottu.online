# Maintenance, Backup & Troubleshooting Guide

## Database Backups

Create a compressed SQL backup inside `infrastructure/backups/`:

```bash
chmod +x infrastructure/scripts/backup.sh infrastructure/scripts/restore.sh
./infrastructure/scripts/backup.sh
```

Schedule daily off-server backups via cron:

```cron
0 3 * * * cd /srv/annamap && ./infrastructure/scripts/backup.sh
```

## Restoring a Backup

```bash
./infrastructure/scripts/restore.sh infrastructure/backups/annamap_YYYYMMDD_HHMMSS.sql.gz
```

## Scheduled Background Jobs

The NestJS backend runs three idempotent jobs automatically:

1. **Hourly:** Expires completed `ONE_TIME` listings using `Asia/Kolkata` local date & end time.
2. **Daily (2 AM):** Flags `RECURRING` listings not confirmed in the last 30 days (`needs_reconfirmation = true`).
3. **Daily (Midnight):** Saves aggregate counts into `analytics_summaries`.

## Troubleshooting

- **Backend fails to start:** Ensure PostgreSQL passes its health check (`docker compose ps`) and `DATABASE_URL` matches `POSTGRES_PASSWORD`.
- **Login cookie not persisted:** If accessing over plain HTTP locally, ensure `COOKIE_SECURE=false`. Use `COOKIE_SECURE=true` only over HTTPS.
- **No states or categories in form:** Run `docker compose exec backend node dist/database/seed-runner.js`.
- **Updating to a new release:** Pull new code, run a backup first, then `docker compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build`.
