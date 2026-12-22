#!/usr/bin/env bash
# Render build step. Safe to repeat on every deploy.
set -o errexit -o nounset -o pipefail

pip install -r requirements.txt
python manage.py collectstatic --no-input
python manage.py migrate --no-input
if [ "${MOTIONCARE_SEED_DEMO:-0}" = "1" ]; then
  python manage.py seed_motioncare --if-empty
fi
python manage.py ensure_admin
