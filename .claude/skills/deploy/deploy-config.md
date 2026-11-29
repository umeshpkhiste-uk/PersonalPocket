# Deploy configuration

## Web (Vercel)
- Project builds from the repo root via `vercel.json`: install `cd frontend && npm install`, build `cd frontend && npx expo export --platform web`, output `frontend/dist`.
- Rewrites: `/privacy` → `privacy.html`, `/terms` → `terms.html`, everything else → `index.html` (SPA).
- Global security headers live in `vercel.json` (nosniff, frame DENY, no-referrer, HSTS, Permissions-Policy, COOP).
- Every push to `main` deploys to production: https://personal-pocket-nu.vercel.app
- Status check: `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses --jq '.[0].state'`

## What `scripts/deploy.sh` does
1. Refuses to run off `main`.
2. Type check (0 errors) and `npm test` in `frontend/`.
3. Rebuilds the legal pages from `docs/legal/` (`scripts/build-legal.mjs`).
4. `git add -A`, commit, push to `origin main`.
5. Polls the commit status for up to 10 minutes and exits non-zero unless Vercel reports `success`.

## Native (EAS, `frontend/eas.json`)
- `development`: dev client, internal.
- `preview`: internal APK.
- `production`: Play app bundle, auto-increments `versionCode`; submit goes to the Play internal track.
- Native builds are manual (`eas build -p android --profile production`); `deploy.sh` does not run them.

## Self-hosted
- `Dockerfile` + `docker/nginx.conf` serve the same static export (`try_files $uri $uri.html /index.html`).
