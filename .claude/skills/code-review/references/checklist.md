# PersonalPocket review checklist

**Security**
- No record data in logs, toasts, network calls, URLs or analytics.
- Crypto only via `src/services/crypto.ts`; keys from `deriveKey(pin, salt)`; never store the PIN.
- Writes that re-encrypt must roll back on failure.

**Navigation & UI**
- Back buttons use `goBack(fallback)` from `src/navigation.ts`, not `router.back()`.
- Pop-ups use `FrameModal` (`components/shared`), not RN `Modal`.
- Colours from `src/theme.ts` tokens / `glass`; no new raw hex except category tints.
- Text fits at 320px; touch targets ≥ 44px; icon-only buttons have `accessibilityLabel`.

**Code**
- New components go in `components/auth`, `components/records` or `components/shared`.
- Imports use the `@/src/...` alias.
- New logic in `services/` or `utils/` gets a test in `frontend/tests/`.
