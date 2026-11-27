# PersonalPocket

Your personal vault: credentials, bank accounts, investments, loans, notes, keys, IDs and licenses,
encrypted on your device with a 6-digit PIN. No account, no server.

Live web app: https://personal-pocket-nu.vercel.app

```
PersonalPocket/
├── CLAUDE.md                     # project guide and rules for Claude Code
├── .claude/
│   ├── settings.json             # shared permissions + hooks
│   ├── settings.local.json       # personal, git-ignored
│   ├── commands/                 # review, deploy, test-all, bootstrap
│   ├── skills/                   # code-review/ (scripts, references, assets), test-writer, security-audit, refactor, verify-web
│   ├── agents/                   # code-reviewer, test-writer, security-auditor, devops-sre
│   ├── hooks/                    # protect-secrets.sh
│   └── plugins/
│       ├── manifest.json         # local plugin marketplace
│       └── vault-guard/          # flags edits that break project rules
├── .mcp.json                     # project MCP servers (chrome-devtools)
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
│   ├── package.json
│   └── tsconfig.json
├── backend/                      # unused FastAPI stub
├── tests/                        # backend tests: unit/, integration/, e2e/  (pytest)
├── docs/                         # architecture, api-reference, onboarding, deploy notes
├── scripts/                      # setup.sh, deploy.sh, seed-db.sh
├── docker/ + Dockerfile          # self-hosted static web build (nginx)
├── store/                        # Play Store listing and assets
├── package.json                  # root scripts (delegate to frontend/ and backend/)
├── tsconfig.json                 # TypeScript for root scripts/
├── .env.example
├── .gitignore
├── vercel.json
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
| Type check / lint | `npm run typecheck` / `npm run lint` |
| Demo data | `npm run seed` → restore `demo-backup.json` (PIN 123456) in Settings |
| Deploy | `npm run deploy -- "message"` |
| Docker | `npm run docker:build && npm run docker:run` → http://localhost:8080 |

New here? Start with `docs/onboarding.md`.
