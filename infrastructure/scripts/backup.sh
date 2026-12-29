#!/usr/bin/env bash
set -euo pipefail

# Creates a compressed PostgreSQL backup inside infrastructure/backups/
BACKUP_DIR="${BACKUP_DIR:-infrastructure/backups}"
TIMESTAMP="$(date +%Y%m%d_%H%M%S)"
DB_USER="${POSTGRES_USER:-annamap}"
DB_NAME="${POSTGRES_DB:-annamap}"
OUT_FILE="${BACKUP_DIR}/annamap_${TIMESTAMP}.sql.gz"

mkdir -p "${BACKUP_DIR}"

echo "Creating backup: ${OUT_FILE}"
docker compose exec -T database pg_dump -U "${DB_USER}" -d "${DB_NAME}" --clean --if-exists --no-owner | gzip > "${OUT_FILE}"

echo "Backup completed successfully ($(du -h "${OUT_FILE}" | cut -f1))."
