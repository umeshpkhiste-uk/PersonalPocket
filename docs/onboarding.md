# Onboarding

1. **Set up:** `npm run setup` at the repo root (needs Node 22+), or `/bootstrap` in Claude Code.
2. **Run:** `npm run dev` → http://localhost:8081. Create any 6-digit PIN; a new vault comes with sample records.
   Need the same demo data in another vault? `npm run seed`, then Settings → Restore Backup with `demo-backup.json` and PIN 123456.
3. **Read:** `CLAUDE.md` (rules), `docs/architecture.md` (how the vault works), `docs/api-reference.md` (what screens can call).
4. **Change something:** screens are in `frontend/app/`, components in `frontend/src/components/{auth,dashboard,records,shared}`, vault logic in `frontend/src/services/` (keep it React-Native-free so it stays testable).
5. **Check:** `npm run typecheck && npm test` (3 known type errors are expected); `npm run test:backend` for the backend stub; or `/test-all` for the full pass including the browser smoke test.
6. **Ship:** `npm run deploy -- "message"` or `/deploy` — commits to `main`, pushes, waits for Vercel.

## Claude Code
| Command | What it does |
|---|---|
| `/bootstrap` | install and start the app |
| `/review` | review your changes (`code-review` skill, `security-auditor` agent for vault code) |
| `/test-all` | type check, lint, tests, browser smoke test |
| `/deploy` | ship to `main` and Vercel |

Skills: `code-review`, `test-writer`, `security-audit`, `refactor`, `verify-web`.
Agents: `code-reviewer`, `test-writer`, `security-auditor`, `devops-sre`.

Plugin: `vault-guard` (in `.claude/plugins/`) warns Claude when an edit breaks a project rule. Install once per machine:
`claude plugin marketplace add ./.claude/plugins/manifest.json --scope local && claude plugin install vault-guard@personalpocket-local --scope local`.

MCP: `.mcp.json` adds the `chrome-devtools` browser server used by `verify-web`; Claude Code asks you to approve it the first time.
