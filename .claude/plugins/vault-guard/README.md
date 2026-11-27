# vault-guard

Claude Code plugin for PersonalPocket. After every Edit/Write to `frontend/app` or `frontend/src`, it tells Claude when the file:

- calls `router.back()` (use `goBack(fallback)`),
- logs with `console.*` (use `logger`),
- imports React Native `Modal` (use `FrameModal`),
- makes a network call from `src/vault/` or `src/services/`.

Install (once per machine, from the repo root):

```
claude plugin marketplace add ./.claude/plugins/manifest.json --scope local
claude plugin install vault-guard@personalpocket-local --scope local
```

Plugin `source` paths in `../manifest.json` are resolved from `.claude/`, hence `./plugins/vault-guard`.
