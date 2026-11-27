# Internal API reference

The app has no HTTP API. These are the modules screens call.

## `useVault()` — `src/vault/VaultContext.tsx`
| Member | Description |
|---|---|
| `status` | `"loading" \| "needs_setup" \| "locked" \| "unlocked"` |
| `data` | decrypted `VaultData` (one array per category), `null` while locked |
| `settings`, `updateSettings(partial)` | biometric and hide-in-screenshots flags |
| `biometricAvailable` | device has enrolled biometrics |
| `setupPin(pin)` | create a new vault (seeded with sample data) |
| `unlockWithPin(pin)` → `boolean` | |
| `unlockWithBiometric()` → `boolean` | |
| `lock()` | clear key and data from memory |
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

## `src/vault/schema.ts`
`CATEGORY_META` (title, icon, tint), `ALL_CATEGORIES`, `SUBTYPES`, `getFields(category, subtype)`, `getSummary(category, record)`, `subtypeLabel`, `requiredKey`, `emptyData()`, `buildSampleData()`.

## `src/navigation.ts`
`goBack(fallback = "/(tabs)")` — back if there's history, otherwise `router.replace(fallback)`. `usesNativeTabs`.

## `src/utils/format.ts`
`formatCurrency`, `formatDate`, `formatRelativeTime`, `genId`, `initials`.
