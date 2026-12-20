#!/usr/bin/env bash
set -uo pipefail
source "$(dirname "$0")/env.sh"
node "$SKILL_DIR/scripts/drive.mjs" close >/dev/null 2>&1 || true
for name in relay dev; do
  pidfile="$STATE/$name.pid"
  [ -f "$pidfile" ] && stop_tree "$(cat "$pidfile")"
  rm -f "$pidfile" "$STATE/$name.log"
done
[ "$PLATFORM" = unproven ] || kill_browser
echo "cleaned up. evidence kept in $EVIDENCE"
