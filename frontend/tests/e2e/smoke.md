# E2E smoke test (browser)

Run with `/test-all` (or the `verify-web` skill) against `npx expo start --web --port 8081`.
Always use a fresh, isolated browser context — never your real vault.

1. Setup: create PIN `123456`, confirm it → Home shows the logo, stats and an empty Recent Items.
2. Add: tap + → Credentials → fill site, username, password → Save → item appears in Recent Items.
3. Detail: header shows star, edit, delete (in that order); every field has a copy icon (toast on tap); tap the star → it fills, Favorites tab lists it.
4. Edit: change the username → Update → Detail shows the new value and is still a favorite.
5. Lock: lock button → PIN screen; wrong PIN shows an error; `123456` unlocks.
6. Change PIN: Settings → Change Master PIN → `123456` → `246810` ×2 → lock → only `246810` unlocks.
7. Backup/Restore: Backup Vault downloads a `.json` with no readable record text; delete the item;
   Restore Backup with that file and `246810` → the item is back.
8. Layout: repeat Home, Categories, Settings, Detail and Form at 320, 375, 412px and a desktop window;
   no clipped tab labels, no horizontal scroll, pop-ups stay inside the phone frame.
9. Refresh on Detail, then tap back → returns to Home, no GO_BACK error.
