# Changelog

All notable changes to PersonalPocket. Dates are YYYY-MM-DD.

## [1.0.0] - 2026-11-29

### Added
- Privacy Policy and Terms & Conditions (`docs/legal/`), hosted at `/privacy` and `/terms`, linked from Settings and the PIN setup screen.
- Delete button on every category card, with one confirmation that states how many entries will be removed. Deleted built-in categories can be re-added by name.
- User-created categories with their own icon and colour, included in encrypted backups.
- Center "+" tab bar, fingerprint unlock with clear status, session timeout in minutes, theme (system/light/dark), and Log Out.
- Favorite, edit and delete actions in every record header; copy button on every field.

### Changed
- Calmer background and centered Home header; removed redundant banners and buttons.
- Expo SDK 58 / React Native 0.88.

### Security
- PIN-derived AES encryption (PBKDF2-SHA256), secure random source on phones, atomic vault setup with rollback.
- Android backups of app data disabled (`allowBackup: false`); security headers on the web app.
