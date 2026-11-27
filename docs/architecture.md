# Architecture

PersonalPocket is a single Expo app (iOS, Android, web) with **no server**. Everything is stored encrypted on the device.

```
 screens (frontend/app, expo-router)
        │  useVault()
        ▼
 VaultProvider (src/vault/VaultContext.tsx) ── schema.ts (categories, fields, summaries)
        │                      │
        ▼                      ▼
 services/crypto.ts      services/storage/ (AsyncStorage + SecureStore; localStorage on web)
 PBKDF2 → AES
```

## Unlock flow
1. Setup: random 16-byte salt → `deriveKey(pin, salt)` (PBKDF2-SHA256, 15k iterations) → store `pp_salt` and `pp_verifier = sha256(key)`.
2. Unlock: derive the key from the entered PIN; if `sha256(key)` matches the verifier, decrypt `pp_data` into memory.
3. The key lives only in memory (`keyRef`). On web it is also kept in `sessionStorage` (`pp_web_session_key`) so a refresh doesn't log you out; closing the tab clears it.
4. Lock clears the in-memory key and data.

## Storage keys
| Key | Contents |
|---|---|
| `pp_salt` | PBKDF2 salt (hex) |
| `pp_verifier` | `sha256(key)` — checks a PIN without decrypting |
| `pp_data` | AES-encrypted JSON of all records |
| `pp_settings` | biometric / hide-in-screenshots flags |
| `pp_biokey` | key copy in SecureStore, only if biometric unlock is on |
| `pp_web_session_key` | web only, sessionStorage |

## Backups
`encrypted-backup-v2` JSON: `{ app, format, exportedAt, note, salt, cipher }`, where `cipher` is the vault AES-encrypted with the PIN at export time.
Restore derives the key from the backup's salt + entered PIN and merges by record id; a record is replaced only if the backup copy is newer.

## UI
- `src/theme.ts` — colour tokens, `glass` style, `brandGradient`.
- `components/shared` — building blocks used everywhere (`ui.tsx`, `FrameModal`, `ScreenBackground`, `Toast`, …).
- `components/records` — record lists, cards, form fields. `components/auth` — PIN pad, privacy cover.
- On wide web screens `app/_layout.tsx` renders the app inside a 430×932 phone frame; `FrameModal` portals pop-ups into it.

## Deploy
Vercel builds `frontend/` with `expo export --platform web` (see `vercel.json`). Native builds use EAS (`frontend/eas.json`).
