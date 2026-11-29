---
name: review
description: Review uncommitted changes (or a given path) for bugs, rule breaks and security issues
---
Use the `code-review` skill on `git diff HEAD` (or on $ARGUMENTS if given).
If anything under `frontend/src/vault/`, `frontend/src/services/` or the PIN/backup screens changed, also run the `security-auditor` agent.
Report findings most-severe first with file:line. Do not edit code unless asked.
