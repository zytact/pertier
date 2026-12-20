# pertier on WSL

- Edge lives at `C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe`. Chrome is not installed.
- The profile is `%LOCALAPPDATA%\verify-pertier\profile`. A profile under `\\wsl.localhost` fails to lock its files.
- `start_browser` in `scripts/wsl.sh` starts Edge through `powershell.exe Start-Process`. Starting `msedge.exe` straight from bash through WSL interop hangs the calling shell, even when it runs in the background with its output redirected.
- Edge picks a free port with `--remote-debugging-port=0` and writes it on the first line of `DevToolsActivePort` in the profile. `start_browser` reads it there and starts `cdp-relay.mjs`, because WSL in NAT mode cannot reach Windows `127.0.0.1`.
- Edge on Windows reaches the WSL dev server at `http://localhost:5199`.
- Each relay connection starts one `powershell.exe`, so every drive command takes about a second.
- `kill_browser` in `scripts/wsl.sh` stops leftover Edge processes and matches only command lines that contain `verify-pertier`. Never kill other `msedge.exe` processes, since the person's own browser may be Edge.
