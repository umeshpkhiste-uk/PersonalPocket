# PersonalPocket — project guide for Claude Code

@AGENTS.md

## Claude Code specifics
- Rules in `.claude/rules/` load automatically: `api-conventions.md` always, `code-style.md` and `testing.md` when you work on matching paths.
- Skills double as slash commands: `/deploy`, `/review`, `/test-all`, `/bootstrap`. `/deploy` reads `.claude/skills/deploy/deploy-config.md`.
- Agents in `.claude/agents/` run in their own context: `code-reviewer`, `security-auditor` (required for vault/PIN/backup changes), `test-writer`, `devops-sre`.
- Hooks: `protect-secrets.sh` blocks edits to secret files, and `validate-bash.sh` blocks force-push, hard reset, `--no-verify`, `CI=1 expo start` and reading `.env`.
- Personal preferences go in `CLAUDE.local.md` and `.claude/settings.local.json` (both gitignored).
