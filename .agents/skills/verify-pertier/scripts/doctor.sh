#!/usr/bin/env bash
set -uo pipefail
source "$(dirname "$0")/env.sh"
fail=0
check() { if eval "$2" >/dev/null 2>&1; then echo "ok   $1"; else echo "FAIL $1"; fail=1; fi; }
check "dev server pid alive" '[ -f "$STATE/dev.pid" ] && alive "$(cat "$STATE/dev.pid")"'
check "app answers with pertier page" 'curl -s "http://127.0.0.1:$APP_PORT/" | grep -q "<title>pertier"'
[ "$PLATFORM" != wsl ] || check "relay pid alive" '[ -f "$STATE/relay.pid" ] && alive "$(cat "$STATE/relay.pid")"'
check "browser answers over CDP" 'curl -s "http://127.0.0.1:$CDP_PORT/json/version" | grep -q Browser'
check "browser has a page target" 'curl -s "http://127.0.0.1:$CDP_PORT/json/list" | grep -q "\"type\": \"page\""'
exit $fail
