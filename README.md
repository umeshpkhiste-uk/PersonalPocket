# PersonalPocket

Your personal vault: credentials, bank accounts, investments, loans, notes, keys, IDs and licenses,
encrypted on your device with a 6-digit PIN. No account, no server.

Live web app: https://personal-pocket-nu.vercel.app

```
PersonalPocket/
├── CLAUDE.md                 # project guide and rules for Claude Code
├── .claude/
│   ├── settings.json         # shared permissions + hooks (settings.local.json is personal, git-ignored)
│   ├── commands/             # /review, /deploy, /test-all, /bootstrap
│   ├── skills/               # code-review (scripts, references, assets), test-writer, security-audit, refactor, verify-web
│   ├── agents/               # code-reviewer, test-writer, security-auditor, devops-sre
│   └── hooks/                # protect-secrets.sh
├── frontend/                 # Expo app (iOS, Android, web)
│   ├── app/                  # screens (expo-router)
│   ├── src/
│   │   ├── components/       # auth/, records/, shared/
│   │   ├── services/         # crypto.ts, storage/, query-client.ts
│   │   ├── vault/            # VaultContext.tsx, schema.ts
│   │   ├── utils/            # format.ts
│   │   └── types/
│   ├── tests/                # unit/, integration/, e2e/
│   ├── assets/               # logo, icons, splash, fonts
│   ├── package.json
│   └── tsconfig.json
├── docs/                     # architecture, api-reference, onboarding, deploy notes
├── scripts/                  # setup.sh, deploy.sh
├── backend/                  # unused API stub
├── store/                    # Play Store listing and assets
├── .env.example
└── vercel.json               # web deploy config
```

## Run locally
```
cd frontend
npm install
npx expo start --web --port 8081
```
Or run `scripts/setup.sh`. Tests: `cd frontend && npm test`. New here? Start with `docs/onboarding.md`.
