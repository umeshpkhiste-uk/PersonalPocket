#!/bin/sh
# PreToolUse hook for Bash: blocks unsafe or project-breaking commands. Exit 2 = block and show the reason to Claude.
cmd=$(cat | sed -n 's/.*"command" *: *"\(.*\)".*/\1/p')
block() { echo "Blocked: $1" >&2; exit 2; }
case "$cmd" in
  *"rm -rf /"|*"rm -rf / "*|*"rm -rf ~"*|*'rm -rf $HOME'*) block "recursive delete of / or home." ;;
  *"git push"*"--force"*|*"git push"*" -f"*) block "force push. Push normally to main." ;;
  *"git reset --hard"*|*"git clean -f"*) block "discards local work. Ask the user first." ;;
  *"--no-verify"*) block "skipping git hooks." ;;
  *"CI=1"*"expo start"*) block "CI=1 disables file watching in the Expo dev server (see CLAUDE.md)." ;;
  *"cat "*".env"*|*"less "*".env"*|*"head "*".env"*) block "reading .env files." ;;
esac
exit 0
