---
name: test-all
description: Run type check, lint, unit + integration tests, then the browser smoke test at phone and desktop sizes
---
1. In `frontend/`: `npm run typecheck`, `npm run lint`, `npm test`. Report failures and stop if any are new.
2. Use the `verify-web` skill to walk `frontend/tests/e2e/smoke.md` at 320, 375, 412px and a desktop window.
3. Summarise: what passed, what failed (screen + width), and anything skipped. $ARGUMENTS
