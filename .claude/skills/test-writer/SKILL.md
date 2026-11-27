---
name: test-writer
description: Write tests for PersonalPocket logic using Node's built-in test runner (app) or pytest (backend). Use when adding or changing code in src/services, src/utils, src/vault or backend/.
---
**App (`frontend/`)**
- `tests/unit/` — one module; `tests/integration/` — several modules together (e.g. setup → backup → change PIN → restore); `tests/e2e/smoke.md` — browser checklist.
- `node:test` + `node:assert/strict`, no extra dependencies. Run `npm test` in `frontend/` (or `npm test` at the repo root).
- Import app code exactly as the app does (`@/src/services/database`). `src/tests/register.mjs` resolves the alias and swaps native modules for shims in `src/tests/shims/` (add a shim there if a new native module is needed).
- Only RN-free modules can run under Node: `src/services/{crypto,auth,database}`, `src/utils/*`, `src/vault/schema`. Keep logic there and keep screens/components thin.
- Each test asserts one behaviour with a name that states it, and covers the failure path (wrong PIN, bad file, missing data).

**Backend (`backend/`)**
- `tests/` at the repo root: `unit/`, `integration/` (FastAPI TestClient + in-memory Mongo via the `fake_db` fixture), `e2e/` (needs `BACKEND_URL`).
- Run `npm run test:backend` (needs `pip install -r backend/requirements.txt -r backend/requirements-dev.txt`).
