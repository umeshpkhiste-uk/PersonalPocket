# PersonalPocket — guide for coding agents

Offline, PIN-encrypted personal vault (credentials, banking, investments, loans, notes, keys, IDs, licenses).
Expo SDK 58 + React Native 0.88 + expo-router, shipped to the web on Vercel and to Android/iOS via EAS.
Claude Code, Codex, Cursor and Copilot all read this file. Claude Code loads it through `CLAUDE.md`.

## Layout
- `frontend/` — the app (Vercel, EAS and the Dockerfile build from here)
  - `app/` — expo-router screens. `(tabs)/` = Home, Categories, Favorites, Settings (`more.tsx`).
    Stack screens: `detail`, `form`, `category`, `change-pin`, `restore`, `info`, `setup`, `unlock`.
  - `src/components/` — `auth/` (PinPad, PrivacyCover), `dashboard/` (StatsGrid, RecentItems), `records/` (AddItemSheet, AddCategorySheet, DeleteCategorySheet, CategoryScreen, RecordCard, Field, DetailRow, ChipRow, CustomFieldRow), `shared/` (ui.tsx, CenterFabTabBar, OptionSheet, FrameModal, ScreenBackground, Toast, SearchBar, ConfirmSheet, EmptyState, error-boundary)
  - `src/services/` — `crypto.ts` (PBKDF2 + AES), `auth.ts` (PIN → key/verifier), `database.ts` (storage keys, seal/open vault, backups, restore merge), `storage/` (device/browser storage), `api.ts` (QueryClient; no network use for vault data)
  - `src/vault/` — `VaultContext.tsx` (React state + I/O, calls the services), `schema.ts` (categories, fields, sample data). Categories are built-in (`CATEGORY_META`) or user-created (`data.customCategories` + `data.customRecords`).
  - `src/utils/` — `helpers.ts` (genId, allRecords, favoriteRecords), `validators.ts` (PIN, website), `format.ts`, `logger.ts` (the only place to log; redacts key-like strings)
  - `src/types/index.ts` — shared types (VaultStatus, VaultSettings, ActionResult, BackupFile, re-exported record types)
  - `src/tests/` — Node test tooling (`register.mjs` alias loader, `shims/` for native modules)
  - `tests/unit/`, `tests/integration/` — app tests (`npm test`); `tests/e2e/smoke.md` — browser checklist
- `backend/` — unused FastAPI stub (the app has no server); its tests are in root `tests/` (pytest)
- `docs/` — architecture.md, api-reference.md, onboarding.md, DEPLOY_VERCEL.md, design_guidelines.json; `legal/` = PRIVACY_POLICY.md + TERMS_AND_CONDITIONS.md (source of `frontend/public/privacy.html` / `terms.html`, rebuilt by `scripts/build-legal.mjs`)
- `frontend/public/` — static files served on the web (legal pages, robots.txt, .well-known/security.txt)
- `.github/` — CI (typecheck, tests, web export, backend pytest), Dependabot, templates
- `scripts/` — setup.sh, deploy.sh, build-legal.mjs, seed-db.sh (writes an encrypted demo backup to restore)
- `docker/` + `Dockerfile` — self-hosted static build (nginx)
- `.claude/` — Claude Code setup:
  - `settings.json` — permissions and hooks; `settings.local.json` holds personal overrides and is gitignored
  - `rules/` — code-style, api-conventions, testing
  - `skills/` — deploy, review, test-all, bootstrap, code-review, security-audit, test-writer, refactor, verify-web
  - `agents/` — code-reviewer, security-auditor, test-writer, devops-sre
  - `hooks/` — protect-secrets.sh (Edit/Write), validate-bash.sh (Bash)
  - `plugins/` — vault-guard
  - `worktrees/` — gitignored
- `.mcp.json` — project MCP servers (chrome-devtools, used by the verify-web skill)

## Commands
At the repo root: `npm run dev | typecheck | lint | test | test:backend | build:web | legal | check | seed | deploy`. In `frontend/`:
- Dev server: `npx expo start --web --port 8081` (do not set `CI=1`, it disables file watching). Always run Expo from `frontend/`, never the repo root — the root is not an app (Expo Go shows "Unable to resolve ../../App").
- Expo Go on phones runs only the current SDK; keep `frontend/` on it (`npx expo install expo@latest && npx expo install --fix`).
- Type check: `npm run typecheck` (should report 0 errors)
- Tests: `npm test` (Node 22+, no extra deps)
- Lint: `npm run lint` (3 known pre-existing errors in VaultContext.tsx from the React Compiler rules)
- Web build (what Vercel runs): `npx expo export --platform web`

## Rules
The rules are split by topic in `.claude/rules/`. Read them before changing code:
- `code-style.md` — screens and components: theme tokens, FrameModal, goBack, 320px fit, styles, category helpers
- `api-conventions.md` — data and services: no data off the device, crypto, logging, validation, privacy-policy updates
- `testing.md` — test layout, what must pass before shipping

## Shipping
After any change: commit to `main`, push, and confirm the Vercel deploy is live at
https://personal-pocket-nu.vercel.app (check `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses`).
Use `scripts/deploy.sh "message"` (the `/deploy` skill in Claude Code).
