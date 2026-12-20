EDGE="/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
WIN_LOCALAPPDATA="$(wslpath "$(cd /mnt/c && cmd.exe /d /c 'echo %LOCALAPPDATA%' 2>/dev/null | tr -d '\r')")"
WIN_HOME="$WIN_LOCALAPPDATA/verify-pertier"
PROFILE_DIR="$WIN_HOME/profile"

start_dev() {
  setsid pnpm exec vp dev --host 127.0.0.1 --port "$APP_PORT" --strictPort >"$STATE/dev.log" 2>&1 &
  echo $! >"$STATE/dev.pid"
}

start_browser() {
  mkdir -p "$PROFILE_DIR"
  rm -f "$PROFILE_DIR/DevToolsActivePort"
  local args="--headless=new --remote-debugging-port=0 --user-data-dir=\"$(wslpath -w "$PROFILE_DIR")\" --window-size=1280,800 --no-first-run --no-default-browser-check about:blank"
  (cd /mnt/c && powershell.exe -NoProfile -NonInteractive -Command \
    "Start-Process -FilePath '$(wslpath -w "$EDGE")' -ArgumentList '$args'" </dev/null >/dev/null 2>&1)
  local win_port=""
  for _ in $(seq 1 60); do
    [ -s "$PROFILE_DIR/DevToolsActivePort" ] && { win_port="$(head -n1 "$PROFILE_DIR/DevToolsActivePort" | tr -d '\r')"; break; }
    sleep 0.5
  done
  [ -n "$win_port" ] || { echo "Edge never wrote DevToolsActivePort in $PROFILE_DIR" >&2; return 1; }
  setsid node "$SKILL_DIR/scripts/cdp-relay.mjs" "$win_port" "$CDP_PORT" >"$STATE/relay.log" 2>&1 &
  echo $! >"$STATE/relay.pid"
}

alive() { kill -0 "$1"; }

stop_tree() { kill -- -"$1" 2>/dev/null; }

kill_browser() {
  (cd /mnt/c && powershell.exe -NoProfile -NonInteractive -Command \
    "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -like '*verify-pertier*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }") >/dev/null 2>&1 || true
}
