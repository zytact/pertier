#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
[ -n "${WSL_DISTRO_NAME:-}" ] || { echo "launch.sh is only proven on WSL. Run /maintain-verification-skill on this machine to add its route." >&2; exit 1; }
source "$SKILL_DIR/scripts/wsl.sh"
mkdir -p "$EVIDENCE"
[ ! -f "$STATE/dev.pid" ] || { echo "An instance is already running. Run cleanup.sh first." >&2; exit 1; }
if curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/"; then echo "Port $APP_PORT is taken by something else. Set PERTIER_APP_PORT." >&2; exit 1; fi

cd "$ROOT"
setsid pnpm exec vp dev --host 127.0.0.1 --port "$APP_PORT" --strictPort >"$STATE/dev.log" 2>&1 &
echo $! >"$STATE/dev.pid"
for _ in $(seq 1 60); do curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/" && break; sleep 0.5; done
curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/" || { echo "Dev server did not answer. See $STATE/dev.log" >&2; exit 1; }

WIN_PORT="$(wsl_start_browser)"
setsid node "$SKILL_DIR/scripts/cdp-relay.mjs" "$WIN_PORT" "$CDP_PORT" >"$STATE/relay.log" 2>&1 &
echo $! >"$STATE/relay.pid"
for _ in $(seq 1 30); do curl -s -o /dev/null "http://127.0.0.1:$CDP_PORT/json/version" && break; sleep 0.5; done
curl -s -o /dev/null "http://127.0.0.1:$CDP_PORT/json/version" || { echo "CDP relay did not answer. See $STATE/relay.log" >&2; exit 1; }
echo "ready app=$APP_URL cdp=127.0.0.1:$CDP_PORT"
