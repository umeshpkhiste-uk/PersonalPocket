# PersonalPocket — project guide for Claude Code

Offline, PIN-encrypted personal vault (credentials, banking, investments, loans, notes, keys, IDs, licenses).
Expo SDK 58 + React Native 0.88 + expo-router, shipped to the web on Vercel and to Android/iOS via EAS.

## Layout
- `frontend/` — the app (Vercel, EAS and the Dockerfile build from here)
  - `app/` — expo-router screens. `(tabs)/` = Home, Categories, Favorites, Settings (`more.tsx`).
    Stack screens: `detail`, `form`, `category`, `change-pin`, `restore`, `info`, `setup`, `unlock`.
  - `src/components/` — `auth/` (PinPad, PrivacyCover), `dashboard/` (StatsGrid, RecentItems), `records/` (AddItemSheet, AddCategorySheet, DeleteCategorySheet, CategoryScreen, RecordCard, Field, DetailRow, ChipRow, CustomFieldRow), `shared/` (ui.tsx, CenterFabTabBar, OptionSheet, FrameModal, ScreenBackground, Toast, SearchBar, ConfirmSheet, EmptyState, error-boundary)
  - `src/services/` — `crypto.ts` (PBKDF2 + AES), `auth.ts` (PIN → key/verifier), `database.ts` (storage keys, seal/open vault, backups, restore merge), `storage/` (device/browser storage), `api.ts` (QueryClient; no network use for vault data)
  - `src/vault/` — `VaultContext.tsx` (React state + I/O, calls the services), `schema.ts` (categories, fields, sample data). Categories are built-in (`CATEGORY_META`) or user-created (`data.customCategories` + `data.customRecords`); always go through `listCategories` / `categoryMeta` / `recordsOf` / `withRecords`, never `CATEGORY_META[id]` or `data[id]` directly.
  - `src/utils/` — `helpers.ts` (genId, allRecords, favoriteRecords), `validators.ts` (PIN, website), `format.ts`, `logger.ts` (the only place to log; redacts key-like strings)
  - `src/types/index.ts` — shared types (VaultStatus, VaultSettings, ActionResult, BackupFile, re-exported record types)
  - `src/tests/` — Node test tooling (`register.mjs` alias loader, `shims/` for native modules)
  - `tests/unit/`, `tests/integration/` — app tests (`npm test`); `tests/e2e/smoke.md` — browser checklist
- `backend/` — unused FastAPI stub (the app has no server); its tests are in root `tests/` (pytest)
- `docs/` — architecture.md, api-reference.md, onboarding.md, DEPLOY_VERCEL.md, design_guidelines.json; `legal/` = PRIVACY_POLICY.md + TERMS_AND_CONDITIONS.md (source of `frontend/public/privacy.html` / `terms.html`, rebuilt by `scripts/build-legal.mjs`; never hand-edit the HTML)
- `frontend/public/` — static files served on the web (legal pages, robots.txt, .well-known/security.txt)
- `.github/` — CI (typecheck, tests, web export, backend pytest), Dependabot, templates
- `scripts/` — setup.sh, deploy.sh, seed-db.sh (writes an encrypted demo backup to restore)
- `docker/` + `Dockerfile` — self-hosted static build (nginx)
- `.claude/` — commands (review, deploy, test-all, bootstrap), skills, agents, hooks, plugins/ (vault-guard)
- `.mcp.json` — project MCP servers (chrome-devtools, used by the verify-web skill)

## Commands
At the repo root: `npm run dev | typecheck | lint | test | test:backend | build:web | seed | deploy`. In `frontend/`:
- Dev server: `npx expo start --web --port 8081` (do not set `CI=1`, it disables file watching). Always run Expo from `frontend/`, never the repo root — the root is not an app (Expo Go shows "Unable to resolve ../../App").
- Expo Go on phones runs only the current SDK; keep `frontend/` on it (`npx expo install expo@latest && npx expo install --fix`).
- Type check: `npm run typecheck` (should report 0 errors)
- Tests: `npm test` (Node 22+, no extra deps; see `.claude/skills/test-writer`)
- Lint: `npm run lint` (3 known pre-existing errors in VaultContext.tsx from the React Compiler rules)
- Web build (what Vercel runs): `npx expo export --platform web`

## Rules
- Vault data never leaves the device: no analytics, no network calls with record data, no remote favicon/logo lookups.
- Never weaken crypto in `src/services/crypto.ts` or `src/vault/` (salted key derivation, `pp_verifier` check, rollback on failed re-encrypt).
- Use theme tokens and `glassStyle(colors)` from `src/theme.ts`; no raw colours in screens except category tints.
- Pop-ups use `FrameModal` (`components/shared`), never RN `Modal` (it must stay inside the desktop phone frame).
- Back buttons use `goBack(fallback)`, never `router.back()` (breaks after a web refresh).
- Text must fit at 320px width; check 320 / 375 / 412px before shipping UI changes.
- New components go in `components/auth|dashboard|records|shared`; imports use the `@/src/...` alias.
- Vault logic goes in `services/` (RN-free, tested); `VaultContext` only wires state and storage to it.
- Log only through `src/utils/logger.ts`; validate input with `src/utils/validators.ts`.
- Never pass a shared or getter-based object as a style: React Native deep-freezes styles in dev and throws "property is not configurable" on phones (web never shows it). Build styles in `makeStyles` or return fresh objects.
- Code that needs `crypto.getRandomValues` relies on `src/services/crypto-polyfill.ts` (phones have no Web Crypto); keep it imported before crypto-js.
- If data handling changes (new storage, permission, network use), update `docs/legal/PRIVACY_POLICY.md` and `store/data-safety.md` in the same change.
- Colours come from theme tokens (light + dark in `src/theme.ts`); never hardcode a surface/text colour, or dark mode breaks.

## Shipping
After any change: commit to `main`, push, and confirm the Vercel deploy is live at
https://personal-pocket-nu.vercel.app (check `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses`).
Use `/deploy` (runs `scripts/deploy.sh`).
