---
description: Type-check, commit to main, push, and confirm the Vercel deploy is live
---
1. In `frontend/`, run `npx tsc --noEmit`. Stop if there are errors other than the known pre-existing ones listed in CLAUDE.md.
2. Commit all intended changes to `main` with a clear message (never commit `.env*` or `.claude/settings.local.json`). $ARGUMENTS
3. `git push origin main`.
4. Poll `gh api repos/umeshpkhiste-uk/PersonalPocket/commits/<sha>/statuses` until Vercel reports `success` or `failure`.
5. On success, fetch https://personal-pocket-nu.vercel.app and confirm the new bundle is served. Report the commit sha and result.
