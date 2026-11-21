#!/usr/bin/env bash
set -uo pipefail
source "$(dirname "$0")/env.sh"
node "$SKILL_DIR/scripts/drive.mjs" close >/dev/null 2>&1 || true
for name in relay dev; do
  pidfile="$STATE/$name.pid"
  [ -f "$pidfile" ] && kill -- -"$(cat "$pidfile")" 2>/dev/null
  rm -f "$pidfile" "$STATE/$name.log"
done
if [ -n "${WSL_DISTRO_NAME:-}" ]; then source "$SKILL_DIR/scripts/wsl.sh"; wsl_kill_browser; fi
echo "cleaned up. evidence kept in $EVIDENCE"
