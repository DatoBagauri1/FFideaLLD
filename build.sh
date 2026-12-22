#!/usr/bin/env bash
# Build step for Render, and for Vercel as "build.sh vercel". Safe to repeat on every deploy.
set -o errexit -o nounset -o pipefail

if [ "${1:-}" = "vercel" ]; then
  # Vercel installs packages and collects static files itself.
  if [ "${VERCEL_ENV:-production}" != "production" ]; then
    echo "Preview build: the database is left unchanged."
    exit 0
  fi
  # Migrate over a direct connection instead of the pooler.
  export DATABASE_URL="${DATABASE_URL_UNPOOLED:-${DATABASE_URL:-}}"
else
  pip install -r requirements.txt
  python manage.py collectstatic --no-input
fi
python manage.py migrate --no-input
if [ "${MOTIONCARE_SEED_DEMO:-0}" = "1" ]; then
  python manage.py seed_motioncare --if-empty
fi
python manage.py ensure_admin
