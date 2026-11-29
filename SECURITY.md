# Security Policy

PersonalPocket stores sensitive personal records, so security reports are taken seriously.

## Reporting a vulnerability

Report privately via GitHub: **Security → Report a vulnerability** on this repository (private advisory). Alternatively, use the support email listed in the app (Settings → Help & Support → Contact support), with the subject `SECURITY: <short summary>`. Please include:

- the affected platform (Android, iOS or web) and app version (Settings → About App);
- steps to reproduce, and the impact you observed;
- any proof-of-concept code, **without real vault data, PINs or backup files**.

Please do not open a public issue for security problems. You'll get an acknowledgement within 3 working days and a fix plan within 14 days for confirmed issues.

## Scope

In scope: PIN and key handling, encryption at rest (`frontend/src/services/crypto.ts`, `auth.ts`, `database.ts`), backup and restore, biometric unlock, auto-lock, and anything that could expose vault data off the device.

Out of scope: attacks that need an already unlocked, rooted/jailbroken device or malware with full device access; denial of service against the static web host.

## Supported versions

Only the latest release of the app (and the live web app) receives security fixes.
