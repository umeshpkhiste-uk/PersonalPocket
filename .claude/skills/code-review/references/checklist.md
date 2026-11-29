# PersonalPocket review checklist

**Security**
- No record data in logs, toasts, network calls, URLs or analytics.
- Crypto only via `src/services/crypto.ts` / `auth.ts`; vault storage format only via `src/services/database.ts`; never store the PIN.
- Logging only via `src/utils/logger.ts`; input checks via `src/utils/validators.ts`.
- Writes that re-encrypt must roll back on failure.

**Navigation & UI**
- Back buttons use `goBack(fallback)` from `src/navigation.ts`, not `router.back()`.
- Pop-ups use `FrameModal` (`components/shared`), not RN `Modal`.
- Colours from `src/theme.ts` tokens / `glassStyle(colors)`; no new raw hex except category tints.
- Text fits at 320px; touch targets ≥ 44px; icon-only buttons have `accessibilityLabel`.

**Code**
- New components go in `components/auth`, `components/dashboard`, `components/records` or `components/shared`.
- Imports use the `@/src/...` alias.
- New logic in `services/` or `utils/` gets a test in `frontend/tests/`.
