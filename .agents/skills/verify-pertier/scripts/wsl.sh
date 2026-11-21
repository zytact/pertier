EDGE="/mnt/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
WIN_LOCALAPPDATA="$(wslpath "$(cd /mnt/c && cmd.exe /d /c 'echo %LOCALAPPDATA%' 2>/dev/null | tr -d '\r')")"
WIN_HOME="$WIN_LOCALAPPDATA/verify-pertier"
PROFILE_DIR="$WIN_HOME/profile"

wsl_start_browser() {
  mkdir -p "$PROFILE_DIR"
  rm -f "$PROFILE_DIR/DevToolsActivePort"
  local args="--headless=new --remote-debugging-port=0 --user-data-dir=\"$(wslpath -w "$PROFILE_DIR")\" --window-size=1280,800 --no-first-run --no-default-browser-check about:blank"
  (cd /mnt/c && powershell.exe -NoProfile -NonInteractive -Command \
    "Start-Process -FilePath '$(wslpath -w "$EDGE")' -ArgumentList '$args'" </dev/null >/dev/null 2>&1)
  for _ in $(seq 1 60); do
    [ -s "$PROFILE_DIR/DevToolsActivePort" ] && { head -n1 "$PROFILE_DIR/DevToolsActivePort" | tr -d '\r'; return 0; }
    sleep 0.5
  done
  echo "Edge never wrote DevToolsActivePort in $PROFILE_DIR" >&2
  return 1
}

wsl_kill_browser() {
  (cd /mnt/c && powershell.exe -NoProfile -NonInteractive -Command \
    "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -like '*verify-pertier*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }") >/dev/null 2>&1 || true
}
