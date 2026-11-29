# Contributing

PersonalPocket is a private project; changes are made by the owner. If you've been given access:

1. Read `CLAUDE.md` (layout, rules) and `docs/onboarding.md` (setup).
2. Run `npm run check` (type check, lint, tests) before committing. The 3 known React Compiler lint errors in `VaultContext.tsx` are expected.
3. Check UI changes at 320, 375 and 412px wide, in light and dark mode.
4. Never add analytics, network calls with record data, or weaken anything in `frontend/src/services/crypto.ts`.
5. Legal text lives in `docs/legal/`. After editing it, run `npm run legal` (or `npm run deploy`) to rebuild the hosted pages.
6. Add a line to `CHANGELOG.md` for user-visible changes.

Report security problems privately — see `SECURITY.md`.
