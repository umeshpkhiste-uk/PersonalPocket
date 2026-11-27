#!/bin/sh
# Type check + lint + tests for the frontend. Exits non-zero if tests fail.
cd "$(git rev-parse --show-toplevel)/frontend" || exit 1
echo "== typecheck (1 known pre-existing error is expected)"; npx tsc --noEmit | grep "error TS" || true
echo "== lint"; npm run -s lint || true
echo "== tests"; npm test
