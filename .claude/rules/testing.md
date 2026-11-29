---
paths:
  - "frontend/tests/**"
  - "frontend/src/services/**"
  - "frontend/src/utils/**"
  - "frontend/src/vault/**"
  - "tests/**"
  - "backend/**"
---
# Testing

- App tests use `node:test` + `node:assert/strict` with no extra dependencies. Run `npm test` in `frontend/` (Node 22+).
- `frontend/tests/unit/` tests one module and `frontend/tests/integration/` tests several together. `frontend/tests/e2e/smoke.md` is the browser checklist.
- Import app code the way the app does (`@/src/services/database`). `src/tests/register.mjs` resolves the alias and swaps native modules for the shims in `src/tests/shims/`.
- New logic in `src/services`, `src/utils` or `src/vault` gets a test (the `test-writer` skill).
- Before shipping: `npm run typecheck` must report 0 errors and `npm test` must pass. `npm run lint` has 3 known errors in VaultContext.tsx from the React Compiler rules; don't add new ones.
- Backend stub tests live in the root `tests/` and run with pytest (`npm run test:backend`).
