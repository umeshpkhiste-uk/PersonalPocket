# PersonalPocket — project guide for Claude Code

Offline, PIN-encrypted personal vault (credentials, banking, investments, loans, notes, keys, IDs, licenses).
Expo 57 + React Native + expo-router, shipped to the web on Vercel and to Android/iOS via EAS.

## Layout
- `frontend/` — the app (all real work happens here)
  - `app/` — expo-router screens. `(tabs)/` = Home, Categories, Favorites, Settings (`more.tsx`).
    Stack screens: `detail`, `form`, `category`, `change-pin`, `restore`, `info`, `setup`, `unlock`.
  - `src/vault/` — `crypto.ts` (key derivation, AES), `schema.ts` (categories, fields), `VaultContext.tsx` (state, backup/restore, change PIN)
  - `src/components/` — shared UI (`ui.tsx` buttons/rows, `FrameModal`, `PinPad`, `ScreenBackground`, …)
  - `src/theme.ts` — colour tokens + `glass` style; `src/navigation.ts` — `goBack()` helper
- `backend/` — unused FastAPI stub (the app has no server)
- `store/` — Play Store listing, privacy policy, assets
- `docs/` — deployment notes, design guidelines
- `.claude/` — commands, skills, agents, hooks for Claude Code

## Commands (run in `frontend/`)
- Dev server: `npx expo start --web --port 8081` (do not set `CI=1`, it disables file watching)
- Type check: `npx tsc --noEmit` (known pre-existing errors: PrivacyCover `absoluteFillObject`, `theme.ts` useTheme typing)
- Lint: `npm run lint`
- Web build (what Vercel runs): `npx expo export --platform web`

## Rules
- Vault data never leaves the device: no analytics, no network calls with record data, no remote favicon/logo lookups.
- Never weaken crypto in `src/vault/` (salted key derivation, `pp_verifier` check, rollback on failed re-encrypt).
- Use theme tokens and `glass` from `src/theme.ts`; no raw colours in screens except category tints.
- Pop-ups use `FrameModal`, never RN `Modal` (it must stay inside the desktop phone frame).
- Back buttons use `goBack(fallback)`, never `router.back()` (breaks after a web refresh).
- Text must fit at 320px width; check 320 / 375 / 412px before shipping UI changes.

## Shipping
After any change: commit to `main`, push, and confirm the Vercel deploy is live at
https://personal-pocket-nu.vercel.app (check `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses`).
Use `/ship-it` for this.
