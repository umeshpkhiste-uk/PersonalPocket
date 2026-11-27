#!/bin/sh
# One-time setup for a fresh clone.
set -e
cd "$(dirname "$0")/.."
node -e 'if (+process.versions.node.split(".")[0] < 22) { console.error("Node 22+ required (tests use built-in TypeScript support)"); process.exit(1) }'
(cd frontend && npm install)
[ -f backend/.env ] || cp .env.example backend/.env
echo "Ready. Start the app: cd frontend && npx expo start --web --port 8081"
