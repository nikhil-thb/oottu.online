#!/usr/bin/env sh
set -eu

echo "Applying database migrations..."
./node_modules/.bin/prisma migrate deploy

if [ "${RUN_SEED:-true}" = "true" ]; then
  echo "Running idempotent reference seed..."
  node dist/database/seed-runner.js || true
fi

echo "Starting Oottu API..."
exec node dist/main.js
