#!/usr/bin/env bash
set -euo pipefail

# Restores a compressed PostgreSQL backup into the running database container.
# Usage: ./infrastructure/scripts/restore.sh infrastructure/backups/annamap_YYYYMMDD_HHMMSS.sql.gz
if [[ $# -lt 1 ]]; then
  echo "Usage: $0 <path-to-backup.sql.gz>"
  exit 1
fi

BACKUP_FILE="$1"
DB_USER="${POSTGRES_USER:-annamap}"
DB_NAME="${POSTGRES_DB:-annamap}"

if [[ ! -f "${BACKUP_FILE}" ]]; then
  echo "Backup file not found: ${BACKUP_FILE}"
  exit 1
fi

echo "Restoring ${BACKUP_FILE} into database '${DB_NAME}'..."
gunzip -c "${BACKUP_FILE}" | docker compose exec -T database psql -U "${DB_USER}" -d "${DB_NAME}" -v ON_ERROR_STOP=1

echo "Restore completed successfully."
