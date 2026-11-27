# Onboarding

1. **Set up:** `scripts/setup.sh` (needs Node 22+), or `/bootstrap` in Claude Code.
2. **Run:** `cd frontend && npx expo start --web --port 8081` → http://localhost:8081. Create any 6-digit PIN; a new vault comes with sample records.
3. **Read:** `CLAUDE.md` (rules), `docs/architecture.md` (how the vault works), `docs/api-reference.md` (what screens can call).
4. **Change something:** screens are in `frontend/app/`, shared pieces in `frontend/src/components/{auth,records,shared}`.
5. **Check:** `npm run typecheck && npm test` in `frontend/` (3 known type errors are expected), or `/test-all` for the full pass including the browser smoke test.
6. **Ship:** `scripts/deploy.sh "message"` or `/deploy` — commits to `main`, pushes, waits for Vercel.

## Claude Code
| Command | What it does |
|---|---|
| `/bootstrap` | install and start the app |
| `/review` | review your changes (`code-review` skill, `security-auditor` agent for vault code) |
| `/test-all` | type check, lint, tests, browser smoke test |
| `/deploy` | ship to `main` and Vercel |

Skills: `code-review`, `test-writer`, `security-audit`, `refactor`, `verify-web`.
Agents: `code-reviewer`, `test-writer`, `security-auditor`, `devops-sre`.
