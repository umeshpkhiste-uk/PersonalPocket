# PersonalPocket — project guide for Claude Code

Offline, PIN-encrypted personal vault (credentials, banking, investments, loans, notes, keys, IDs, licenses).
Expo 57 + React Native + expo-router, shipped to the web on Vercel and to Android/iOS via EAS.

## Layout
- `frontend/` — the app (Vercel and EAS build from here)
  - `app/` — expo-router screens. `(tabs)/` = Home, Categories, Favorites, Settings (`more.tsx`).
    Stack screens: `detail`, `form`, `category`, `change-pin`, `restore`, `info`, `setup`, `unlock`.
  - `src/components/auth/` — PinPad, PrivacyCover
  - `src/components/records/` — CategoryScreen, RecordCard, Field, DetailRow, ChipRow, CustomFieldRow
  - `src/components/shared/` — ui.tsx (buttons, rows, AppLogo), FrameModal, ScreenBackground, Toast, SearchBar, ConfirmSheet, EmptyState, error-boundary
  - `src/services/` — crypto.ts (PBKDF2 + AES), storage/ (device/browser storage), query-client.ts
  - `src/vault/` — VaultContext.tsx (state, backup/restore, change PIN), schema.ts (categories, fields)
  - `src/utils/` — format helpers; `src/types/` — module declarations; `src/theme.ts`, `src/navigation.ts`, `src/typography.ts`
  - `tests/unit/`, `tests/integration/` — Node test runner; `tests/e2e/smoke.md` — browser checklist
- `docs/` — architecture.md, api-reference.md, onboarding.md, DEPLOY_VERCEL.md, design_guidelines.json
- `scripts/` — setup.sh, deploy.sh
- `backend/` — unused FastAPI stub (the app has no server); `store/` — Play Store listing and assets
- `.claude/` — commands (review, deploy, test-all, bootstrap), skills, agents, hooks

## Commands (run in `frontend/`)
- Dev server: `npx expo start --web --port 8081` (do not set `CI=1`, it disables file watching)
- Type check: `npm run typecheck` (3 known pre-existing errors: PrivacyCover `absoluteFillObject`, `theme.ts` useTheme typing)
- Tests: `npm test` (Node 22+, no extra deps; see `.claude/skills/test-writer`)
- Lint: `npm run lint`
- Web build (what Vercel runs): `npx expo export --platform web`

## Rules
- Vault data never leaves the device: no analytics, no network calls with record data, no remote favicon/logo lookups.
- Never weaken crypto in `src/services/crypto.ts` or `src/vault/` (salted key derivation, `pp_verifier` check, rollback on failed re-encrypt).
- Use theme tokens and `glass` from `src/theme.ts`; no raw colours in screens except category tints.
- Pop-ups use `FrameModal` (`components/shared`), never RN `Modal` (it must stay inside the desktop phone frame).
- Back buttons use `goBack(fallback)`, never `router.back()` (breaks after a web refresh).
- Text must fit at 320px width; check 320 / 375 / 412px before shipping UI changes.
- New components go in `components/auth|records|shared`; imports use the `@/src/...` alias.

## Shipping
After any change: commit to `main`, push, and confirm the Vercel deploy is live at
https://personal-pocket-nu.vercel.app (check `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses`).
Use `/deploy` (runs `scripts/deploy.sh`).
