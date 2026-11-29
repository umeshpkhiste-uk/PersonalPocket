---
name: bootstrap
description: Set up a fresh clone so the app runs locally
---
Run `scripts/setup.sh` from the repo root, then start the dev server in the background with
`cd frontend && npx expo start --web --port 8081` (no `CI=1`). Confirm http://localhost:8081 returns 200 and give the user the link.
