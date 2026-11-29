# Internal API reference

The app has no HTTP API. These are the modules screens call.

## `useVault()` — `src/vault/VaultContext.tsx`
| Member | Description |
|---|---|
| `status` | `"loading" \| "needs_setup" \| "locked" \| "unlocked"` |
| `data` | decrypted `VaultData` (one array per category), `null` while locked |
| `settings`, `updateSettings(partial)` | `biometricEnabled`, `screenshotProtection`, `autoLockMinutes` (1–1440, default 5), `theme` (`system`/`light`/`dark`) |
| `biometricAvailable` | device has enrolled biometrics |
| `setupPin(pin)` | create a new vault (seeded with sample data) |
| `unlockWithPin(pin)` → `boolean` | |
| `unlockWithBiometric()` → `boolean` | |
| `lock()` | clear key and data from memory (also used by Settings → Log Out) |
| `markActive()` | resets the auto-lock timer (root view touches; web also listens for keys/scroll) |
| `getRecord(category, id)` | |
| `upsertRecord(category, record)` | add or replace; re-encrypts and saves |
| `deleteRecord(category, id)` | |
| `checkPin(pin)` → `boolean` | verify without unlocking |
| `changePin(current, next)` → `{ok, message}` | new salt, re-encrypts everything, rolls back on failure |
| `exportVault()` → `{ok, message}` | v2 encrypted backup (download on web, share sheet on native) |
| `restoreBackup(text, pin)` → `{ok, message}` | merge a backup into the vault |
| `wipeAll()` | delete every key and record |

## `src/services/crypto.ts`
`randomHex(bytes)`, `deriveKey(pin, saltHex)`, `sha256(value)`, `encryptString(plain, keyHex)`, `decryptString(cipher, keyHex)`.

## `src/services/auth.ts`
| Function | Description |
|---|---|
| `createPinCredentials(pin)` → `{salt, key, verifier}` | new random salt; used by setup and PIN change |
| `keyForPin(pin, salt, verifier)` → `key \| null` | the vault key if the PIN is right |
| `isKeyValid(key, verifier)` | checks a remembered key (web session) |

## `src/services/database.ts`
| Export | Description |
|---|---|
| `STORAGE_KEYS` | `pp_salt`, `pp_verifier`, `pp_biokey`, `pp_data`, `pp_settings`, `pp_web_session_key` |
| `sealVault(data, key)` / `openVault(cipher, key)` | encrypt / decrypt the stored vault (unreadable → empty vault) |
| `normalizeVault(parsed)` | fills missing categories |
| `buildBackup(data, key, salt, now?)` → `BackupFile` | v2 backup object |
| `parseBackup(text)` → `BackupFile \| null` | rejects non-PersonalPocket files |
| `openBackup(backup, pin, fallbackSalt)` → data `\| null` | v1 backups use `fallbackSalt` |
| `mergeVaults(current, restored)` → `{next, added, updated}` | adds missing records, replaces only older ones |
| `restoreMessage(added, updated)` | user-facing result text |
| `DEFAULT_SETTINGS`, `normalizeSettings(raw)` | settings defaults; repairs saved settings |
| `isIdleExpired(lastActive, now, minutes)` | auto-lock check |

## `src/services/api.ts`
`queryClient` — the app's only network boundary. Vault data must never be sent.

## `src/vault/schema.ts`
`CATEGORY_META` (title, icon, tint), `ALL_CATEGORIES`, `SUBTYPES`, `getFields(category, subtype)`, `getSummary(category, record)`, `subtypeLabel`, `requiredKey`, `emptyData()`, `buildSampleData()`.

## `src/navigation.ts`
`goBack(fallback = "/(tabs)")` — back if there's history, otherwise `router.replace(fallback)`. `usesNativeTabs`.

## `src/utils/`
- `format.ts` — `formatCurrency`, `formatDate`, `formatRelativeTime`, `initials`
- `helpers.ts` — `genId`, `allRecords(data)` (newest first), `favoriteRecords(data)`, type `VaultItem`
- `validators.ts` — `PIN_LENGTH`, `isValidPin`, `sanitizePin`, `isWebsite`, `toWebUrl`, `isBlank`, `AUTO_LOCK_PRESETS`, `parseAutoLockMinutes`, `formatMinutes`
- `logger.ts` — `logger.debug|info|warn|error` (debug/info dev-only; key-like strings masked), `redact`

## `src/types/index.ts`
`VaultStatus`, `VaultSettings`, `ActionResult`, `BackupFile`, plus `Category`, `VaultRecord`, `VaultData`, `FieldDef`, … from `vault/schema`.

## Components
- `components/dashboard` — `StatsGrid({stats})`, `RecentItems({items})`
- `components/shared/OptionSheet` — single-choice bottom sheet (theme, session timeout)
- `src/theme.ts` — `useTheme()`, `useThemePreference()`, `setThemePreference()`, `glassStyle(colors)`, light + dark `themes`
- `components/shared/ui.tsx — `AppLogo`, `IconTile`, `GradientButton`, `SoftButton`, `OutlineButton`, `GlassRow`

## Backend (unused stub)
`GET /api/` → `{"message": "Hello World"}` · `POST /api/status {client_name}` · `GET /api/status`.
