---
name: refactor
description: Restructure PersonalPocket code without changing behaviour. Use when moving files, splitting components, or removing duplication.
---
1. Before: run `npm run typecheck` and `npm test` in `frontend/` and note the baseline (3 known type errors).
2. Move files with `git mv` so history follows. Put components in `components/auth|dashboard|records|shared`, I/O-free vault logic in `services/` (`auth`, `database`, `crypto`), pure helpers in `utils/` (`helpers`, `validators`, `format`, `logger`), shared types in `types/index.ts`.
3. Update every import to the `@/src/...` alias (`grep -rn` the old path in `frontend/app` and `frontend/src` until nothing is left). Relative `require()` asset paths change depth when a file moves.
4. After: type check must be back to the baseline and tests green. Then run the `verify-web` skill on the screens you touched.
5. Keep behaviour identical — no feature changes in a refactor commit.
