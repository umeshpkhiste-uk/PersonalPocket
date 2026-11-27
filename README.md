# PersonalPocket

Your personal vault: credentials, bank accounts, investments, loans, notes, keys, IDs and licenses,
encrypted on your device with a 6-digit PIN. No account, no server.

Live web app: https://personal-pocket-nu.vercel.app

```
PersonalPocket/
├── CLAUDE.md            # project guide and rules for Claude Code
├── .claude/
│   ├── settings.json    # shared permissions + hooks
│   ├── commands/        # /ship-it, /check-mobile
│   ├── skills/          # verify-web
│   ├── agents/          # vault-security-reviewer
│   └── hooks/           # protect-secrets.sh
├── frontend/            # Expo app (iOS, Android, web)
│   ├── app/             # screens (expo-router)
│   ├── src/             # components, vault crypto, theme
│   └── assets/          # logo, icons, splash
├── backend/             # unused API stub
├── store/               # Play Store listing and assets
├── docs/                # deployment and design notes
└── vercel.json          # web deploy config
```

## Run locally
```
cd frontend
npm install
npx expo start --web --port 8081
```
See `docs/DEPLOY_VERCEL.md` for deployment.
