# Architecture

PersonalPocket is a single Expo app (iOS, Android, web) with **no server**. Everything is stored encrypted on the device.

```
 screens (frontend/app, expo-router)  ── components/{auth,dashboard,records,shared}
        │  useVault()
        ▼
 VaultProvider (src/vault/VaultContext.tsx)   React state + storage I/O only
        │
        ├── services/auth.ts       PIN → salt, key, verifier
        ├── services/database.ts   storage keys, seal/open vault, backup files, restore merge
        │        └── services/crypto.ts   PBKDF2-SHA256 → AES
        └── services/storage/      AsyncStorage + SecureStore (localStorage on web)

 utils/  helpers · validators · format · logger        types/index.ts  shared types
```

`services/auth.ts`, `services/database.ts`, `services/crypto.ts`, `utils/*` and `vault/schema.ts` have no React Native
imports, so they run under Node and are covered by `frontend/tests` (`npm test`).

## Unlock flow
1. Setup: random 16-byte salt → `deriveKey(pin, salt)` (PBKDF2-SHA256, 15k iterations) → store `pp_salt` and `pp_verifier = sha256(key)`.
2. Unlock: derive the key from the entered PIN; if `sha256(key)` matches the verifier, decrypt `pp_data` into memory.
3. The key lives only in memory (`keyRef`). On web it is also kept in `sessionStorage` (`pp_web_session_key`) so a refresh doesn't log you out; closing the tab clears it.
4. Lock (or Settings → Log Out) clears the in-memory key and data.
5. Auto-lock: after `autoLockMinutes` (Settings → Session Timeout, default 5) without a touch, key press or scroll, the vault locks. On native the check also runs when the app returns to the foreground; on web the last-activity time is kept in `sessionStorage` (`pp_web_last_active`) so a refresh after the timeout asks for the PIN.

## Storage keys
| Key | Contents |
|---|---|
| `pp_salt` | PBKDF2 salt (hex) |
| `pp_verifier` | `sha256(key)` — checks a PIN without decrypting |
| `pp_data` | AES-encrypted JSON of all records, plus user-created categories (`customCategories`, `customRecords`) and deleted built-ins (`hiddenCategories`) |
| `pp_settings` | biometric, hide-in-screenshots, auto-lock minutes, theme |
| `pp_biokey` | key copy in SecureStore, only if biometric unlock is on |
| `pp_web_session_key` | web only, sessionStorage |
| `pp_web_last_active` | web only, sessionStorage — last activity time for auto-lock |

## Backups
`encrypted-backup-v2` JSON: `{ app, format, exportedAt, note, salt, cipher }`, where `cipher` is the vault AES-encrypted with the PIN at export time.
Restore derives the key from the backup's salt + entered PIN and merges by record id; a record is replaced only if the backup copy is newer.

## UI
- `src/theme.ts` — colour tokens (light + dark), `glassStyle(colors)`, `brandGradient`.
- `components/shared` — building blocks used everywhere (`ui.tsx`, `FrameModal`, `ScreenBackground`, `Toast`, …).
- `components/records` — record lists, cards, form fields. `components/auth` — PIN pad, privacy cover.
- On wide web screens `app/_layout.tsx` renders the app inside a 430×932 phone frame; `FrameModal` portals pop-ups into it.

## Deploy
- Vercel builds `frontend/` with `expo export --platform web` (see `vercel.json`).
- Self-hosting: `Dockerfile` builds the same static export and serves it with nginx (`docker/nginx.conf`, SPA fallback + the same cache headers).
- Native builds use EAS (`frontend/eas.json`).

## Backend
`backend/server.py` is an unused FastAPI + Mongo stub from the project template; the app never calls it. Its tests are in the root `tests/`.
