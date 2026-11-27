---
name: security-audit
description: Audit PersonalPocket for vault security problems — crypto, PIN handling, storage, backups, data leaks. Use before releases or after touching vault/PIN/backup code.
---
1. Read `frontend/src/services/crypto.ts`, `auth.ts`, `database.ts`, `frontend/src/vault/VaultContext.tsx`, `frontend/src/services/storage/`, and the PIN/backup screens (`app/setup.tsx`, `unlock.tsx`, `change-pin.tsx`, `restore.tsx`).
2. Check the items in the `security-auditor` agent's list, plus:
   - `grep -rn "console\.\|fetch(\|XMLHttpRequest\|Linking.openURL" frontend/app frontend/src` — nothing sends or logs record data.
   - Lock clears the in-memory key and the web session key.
   - Hide in Screenshots / PrivacyCover covers the app when backgrounded.
3. Run `npm test` in `frontend/` — the crypto and backup tests must pass.
4. Report each issue with file:line, impact, and fix. State what you did not check.
