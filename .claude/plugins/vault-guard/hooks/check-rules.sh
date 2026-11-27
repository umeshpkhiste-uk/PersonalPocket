#!/bin/sh
# After Claude edits an app file, report project-rule breaks back to Claude (exit 2 = show stderr to Claude).
path=$(cat | sed -n 's/.*"file_path" *: *"\([^"]*\)".*/\1/p')
case "$path" in
  */frontend/app/*.tsx|*/frontend/app/*.ts|*/frontend/src/*.tsx|*/frontend/src/*.ts) ;;
  *) exit 0 ;;
esac
# The approved wrappers themselves (and Node test tooling) are exempt.
case "$path" in */frontend/src/tests/*|*/src/navigation.ts|*/components/shared/FrameModal.tsx) exit 0 ;; esac
[ -f "$path" ] || exit 0

problems=""
add() { problems="$problems\n- $1"; }
grep -n 'router\.back()' "$path" >/dev/null && add "router.back() breaks after a web refresh — use goBack(fallback) from src/navigation.ts"
case "$path" in */utils/logger.ts) ;; *) grep -nE '\bconsole\.(log|info|debug|warn|error)\(' "$path" >/dev/null && add "console.* can leak vault data — use logger from src/utils/logger.ts" ;; esac
grep -nE 'import[^;]*\bModal\b[^;]*from "react-native"' "$path" >/dev/null && add "React Native Modal escapes the desktop phone frame — use FrameModal from src/components/shared/FrameModal"
case "$path" in */src/vault/*|*/src/services/*)
  case "$path" in */services/api.ts) ;; *) grep -nE '\bfetch\(|XMLHttpRequest|axios' "$path" >/dev/null && add "network call in vault/services code — vault data must never leave the device" ;; esac ;;
esac

[ -z "$problems" ] && exit 0
printf "vault-guard: %s breaks project rules:%b\n" "${path##*/frontend/}" "$problems" >&2
exit 2
