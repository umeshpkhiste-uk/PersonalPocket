---
name: verify-web
description: Drive the PersonalPocket web app in a browser to verify a UI change on phone and desktop sizes. Use after changing any screen or component.
---
1. Make sure the dev server is up: `curl -s -o /dev/null -w '%{http_code}' http://localhost:8081` returns 200; otherwise start `npx expo start --web --port 8081` in `frontend/` in the background.
2. Open the app in a fresh, isolated browser context so the user's own vault is never touched. Create a throwaway vault with PIN `123456`.
3. For each width (320, 375, 412) and a desktop window (phone frame mode), screenshot the changed screens.
4. Check: no text truncated or wrapped mid-word in tab labels and titles; no horizontal scroll; pop-ups stay inside the phone frame; the + button sits above the tab bar; back buttons work after a page refresh.
5. Report findings per screen and width. Do not change code in this skill.
