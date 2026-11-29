#!/bin/sh
# Check, commit to main, push, and wait for Vercel. Usage: scripts/deploy.sh "commit message"
set -e
cd "$(dirname "$0")/.."
msg=${1:?usage: scripts/deploy.sh "commit message"}
[ "$(git branch --show-current)" = main ] || { echo "Not on main"; exit 1; }
errors=$(cd frontend && npx tsc --noEmit | grep -c "error TS" || true)
[ "$errors" -eq 0 ] || { echo "Type check: $errors errors. Fix them first."; exit 1; }
(cd frontend && npm test)
node scripts/build-legal.mjs >/dev/null  # keep hosted legal pages in sync with docs/legal
git add -A
git diff --cached --quiet && { echo "Nothing to commit"; exit 0; }
git commit -m "$msg"
git push origin main
sha=$(git rev-parse HEAD)
repo=$(gh repo view --json nameWithOwner -q .nameWithOwner)
for _ in $(seq 1 40); do
  state=$(gh api "repos/$repo/commits/$sha/statuses" --jq '.[0].state' 2>/dev/null || true)
  case "$state" in success|failure|error) break ;; esac
  sleep 15
done
echo "Commit $sha — Vercel: ${state:-unknown}"
[ "$state" = success ]
