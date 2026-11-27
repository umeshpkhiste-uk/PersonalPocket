---
name: test-writer
description: Write tests for PersonalPocket logic using Node's built-in test runner. Use when adding or changing code in src/services, src/utils or src/vault.
---
- Tests live in `frontend/tests/unit/` (one module) or `frontend/tests/integration/` (several modules together); browser flows go in `frontend/tests/e2e/smoke.md`.
- Use `node:test` + `node:assert/strict`; no extra dependencies. Run with `npm test` in `frontend/`.
- Import source with a relative path and `.ts` extension (`../../src/services/crypto.ts`); the `@/` alias doesn't work under Node.
- Native modules (e.g. `expo-crypto`) must be replaced with `mock.module(...)` before a dynamic `await import(...)` — see `tests/unit/crypto.test.ts`.
- Modules that import React Native or use `@/` imports can't run under Node; test their pure helpers instead or add an e2e step.
- Each test asserts one behaviour, with a name that states it. Cover the failure path (wrong PIN, bad input), not only the happy path.
