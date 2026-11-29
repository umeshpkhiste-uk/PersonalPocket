# PersonalPocket

Your personal vault: credentials, bank accounts, investments, loans, notes, keys, IDs and licenses,
encrypted on your device with a 6-digit PIN. No account, no server.

Live web app: https://personal-pocket-nu.vercel.app

```
PersonalPocket/
├── CLAUDE.md                     # Claude Code guide (imports AGENTS.md)
├── CLAUDE.local.md               # personal, git-ignored
├── AGENTS.md                     # shared agent guide (Claude Code, Codex, Cursor, Copilot)
├── .claude/
│   ├── settings.json             # shared permissions + hooks
│   ├── settings.local.json       # personal, git-ignored
│   ├── rules/                    # code-style.md, api-conventions.md, testing.md
│   ├── skills/                   # deploy/ (SKILL.md, deploy-config.md), review, test-all, bootstrap, code-review, test-writer, security-audit, refactor, verify-web
│   ├── agents/                   # code-reviewer, security-auditor, test-writer, devops-sre
│   ├── hooks/                    # protect-secrets.sh, validate-bash.sh
│   ├── worktrees/                # git-ignored
│   └── plugins/
│       ├── manifest.json         # local plugin marketplace
│       └── vault-guard/          # flags edits that break project rules
├── .mcp.json                     # project MCP servers (chrome-devtools)
├── .github/                      # CI workflow, Dependabot, issue + PR templates
├── frontend/                     # Expo app (iOS, Android, web)
│   ├── app/                      # screens (expo-router)
│   ├── src/
│   │   ├── components/           # auth/, dashboard/, records/, shared/
│   │   ├── services/             # api.ts, auth.ts, database.ts, crypto.ts, storage/
│   │   ├── utils/                # logger.ts, validators.ts, helpers.ts, format.ts
│   │   ├── types/                # index.ts
│   │   ├── vault/                # VaultContext.tsx, schema.ts
│   │   └── tests/                # Node test tooling (alias loader, native shims)
│   ├── tests/                    # unit/, integration/, e2e/  (npm test)
│   ├── assets/
│   ├── public/                   # served as-is on the web: privacy.html, terms.html (generated), robots.txt, .well-known/
│   ├── package.json
│   └── tsconfig.json
├── backend/                      # unused FastAPI stub
├── tests/                        # backend tests: unit/, integration/, e2e/  (pytest)
├── docs/                         # architecture, api-reference, onboarding, deploy notes
│   └── legal/                    # PRIVACY_POLICY.md, TERMS_AND_CONDITIONS.md (source of the hosted pages)
├── scripts/                      # setup.sh, deploy.sh, seed-db.sh, build-legal.mjs
├── docker/ + Dockerfile          # self-hosted static web build (nginx)
├── store/                        # Play Store listing and assets
├── package.json                  # root scripts (delegate to frontend/ and backend/)
├── tsconfig.json                 # TypeScript for root scripts/
├── .env.example / .editorconfig / .nvmrc
├── .gitignore
├── vercel.json                   # build, /privacy + /terms routes, security headers
├── CHANGELOG.md · CONTRIBUTING.md · SECURITY.md · LICENSE
└── README.md
```

## Run locally
```
cd frontend
npm install
npx expo start --web --port 8081
```
Or from the repo root: `npm run setup`, then `npm run dev`.

| Task | Command (repo root) |
|---|---|
| App tests | `npm test` |
| Backend tests | `npm run test:backend` |
| Type check / lint | `npm run typecheck` / `npm run lint` (all three: `npm run check`) |
| Rebuild legal pages | `npm run legal` (after editing `docs/legal/`) |
| Demo data | `npm run seed` → restore `demo-backup.json` (PIN 123456) in Settings |
| Deploy | `npm run deploy -- "message"` |
| Docker | `npm run docker:build && npm run docker:run` → http://localhost:8080 |

New here? Start with `docs/onboarding.md`.

## Legal
- Privacy Policy: https://personal-pocket-nu.vercel.app/privacy ([source](docs/legal/PRIVACY_POLICY.md))
- Terms and Conditions: https://personal-pocket-nu.vercel.app/terms ([source](docs/legal/TERMS_AND_CONDITIONS.md))
- Security reports: see [SECURITY.md](SECURITY.md). License: proprietary, see [LICENSE](LICENSE).
