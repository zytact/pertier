#!/usr/bin/env bash
set -euo pipefail
source "$(dirname "$0")/env.sh"
[ "$PLATFORM" != unproven ] || { echo "launch.sh is only proven on WSL and Windows (Git Bash). Run /maintain-verification-skill on this machine to add its route." >&2; exit 1; }
mkdir -p "$EVIDENCE"
[ ! -f "$STATE/dev.pid" ] || { echo "An instance is already running. Run cleanup.sh first." >&2; exit 1; }
if curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/"; then echo "Port $APP_PORT is taken by something else. Set PERTIER_APP_PORT." >&2; exit 1; fi
if curl -s -o /dev/null "http://127.0.0.1:$CDP_PORT/"; then echo "Port $CDP_PORT is taken by something else. Set PERTIER_CDP_PORT." >&2; exit 1; fi

cd "$ROOT"
start_dev
for _ in $(seq 1 60); do curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/" && break; sleep 0.5; done
curl -s -o /dev/null "http://127.0.0.1:$APP_PORT/" || { echo "Dev server did not answer. See $STATE/dev.log" >&2; exit 1; }

start_browser
for _ in $(seq 1 30); do curl -s -o /dev/null "http://127.0.0.1:$CDP_PORT/json/version" && break; sleep 0.5; done
curl -s -o /dev/null "http://127.0.0.1:$CDP_PORT/json/version" || { echo "Browser did not answer over CDP on port $CDP_PORT." >&2; exit 1; }
echo "ready app=$APP_URL cdp=127.0.0.1:$CDP_PORT"
