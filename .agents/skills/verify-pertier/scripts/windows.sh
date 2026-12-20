EDGE='C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
PROFILE_DIR="$LOCALAPPDATA\\verify-pertier\\profile"

start_hidden() {
  powershell.exe -NoProfile -NonInteractive -Command \
    "(Start-Process -FilePath '$1' -ArgumentList '$2' -WorkingDirectory '$(cygpath -w "$ROOT")' -WindowStyle Hidden -PassThru).Id" | tr -d '\r'
}

start_dev() {
  start_hidden cmd.exe "/d /c pnpm exec vp dev --host 127.0.0.1 --port $APP_PORT --strictPort > \"$(cygpath -w "$STATE/dev.log")\" 2>&1" >"$STATE/dev.pid"
}

start_browser() {
  start_hidden "$EDGE" "--headless=new --remote-debugging-port=$CDP_PORT --user-data-dir=\"$PROFILE_DIR\" --window-size=1280,800 --no-first-run --no-default-browser-check about:blank" >/dev/null
}

alive() { tasklist //FI "PID eq $1" //NH | grep -qw "$1"; }

stop_tree() { taskkill //T //F //PID "$1" >/dev/null 2>&1; }

kill_browser() {
  powershell.exe -NoProfile -NonInteractive -Command \
    "Get-CimInstance Win32_Process -Filter \"Name='msedge.exe'\" | Where-Object { \$_.CommandLine -like '*verify-pertier*' } | ForEach-Object { Stop-Process -Id \$_.ProcessId -Force -ErrorAction SilentlyContinue }" >/dev/null 2>&1 || true
}
