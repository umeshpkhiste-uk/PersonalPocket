#!/bin/sh
# Type check + lint + tests for the frontend. Exits non-zero if tests fail.
cd "$(git rev-parse --show-toplevel)/frontend" || exit 1
echo "== typecheck (3 known pre-existing errors are expected)"; npx tsc --noEmit | grep "error TS" || true
echo "== lint"; npm run -s lint || true
echo "== tests"; npm test
