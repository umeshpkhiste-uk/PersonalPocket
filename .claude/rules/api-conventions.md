# Data and service conventions

The app has no server API. Its "API" is the vault service layer. These rules apply everywhere.

- Vault data never leaves the device: no analytics, no network calls with record data, no remote favicon or logo lookups.
- Never weaken the crypto in `src/services/crypto.ts` or `src/vault/`: salted key derivation, the `pp_verifier` check, and rollback when a re-encrypt fails.
- Vault logic goes in `src/services/` (RN-free, tested). `VaultContext` only wires state and storage to it.
- Log only through `src/utils/logger.ts`, which redacts key-like strings. Validate input with `src/utils/validators.ts`.
- Code that needs `crypto.getRandomValues` relies on `src/services/crypto-polyfill.ts` (phones have no Web Crypto). Keep it imported before crypto-js.
- If data handling changes (new storage, permission or network use), update `docs/legal/PRIVACY_POLICY.md` and `store/data-safety.md` in the same change, then run `npm run legal`. Never hand-edit `frontend/public/privacy.html` or `terms.html`.
- Changes to `src/vault/`, `src/services/`, backup/restore or PIN screens get a pass from the `security-auditor` agent before shipping.
