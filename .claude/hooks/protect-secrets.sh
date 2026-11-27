#!/bin/sh
# Blocks Claude from editing env/secret files. Exit 2 = block and show the reason to Claude.
path=$(cat | sed -n 's/.*"file_path" *: *"\([^"]*\)".*/\1/p')
case "$path" in
  *.env|*.env.*|*credentials*.json|*.pem|*.key)
    echo "Blocked: $path looks like a secrets file. Edit it by hand." >&2
    exit 2 ;;
esac
exit 0
