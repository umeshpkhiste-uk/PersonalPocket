---
name: deploy
description: Type-check, test, commit to main, push, and confirm the Vercel deploy is live
---
Run `scripts/deploy.sh "<commit message>"` from the repo root. $ARGUMENTS
It stops on type errors (other than the known one in CLAUDE.md) or failing tests, then commits to `main`,
pushes, and waits for Vercel. Report the commit sha and the Vercel result. Never commit `.env*` or `.claude/settings.local.json`.

Deploy settings (Vercel build, rewrites, EAS profiles, status check) are in `deploy-config.md` next to this file.
