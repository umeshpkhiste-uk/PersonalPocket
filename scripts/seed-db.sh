#!/bin/sh
# Create an encrypted demo backup to load into the app. Usage: scripts/seed-db.sh [PIN] [output.json]
# The vault lives on the device/browser, so "seeding" means producing a backup you restore in Settings.
set -e
root="$(cd "$(dirname "$0")/.." && pwd)"
node --no-warnings --import "$root/frontend/src/tests/register.mjs" "$root/scripts/seed-db.ts" "$@"
