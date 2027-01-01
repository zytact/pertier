---
name: verify-pertier
description: Drive the pertier web app (a static Vite + React page that shows what each AI model costs per turn on a chosen subscription tier) in a headless browser and capture proof. Use to verify any user-visible change to pertier, to reproduce a UI bug, or before filing a PR.
---

# Verify pertier

pertier is one static web page. The only surface is the browser UI. There is no backend, no auth and no database. The page reads `src/data/generated.ts`, which `pnpm refresh` (`scripts/refresh-data.ts`) generates from the Priors API dataset (`https://mypriors.com/api/v1/dataset`). Everything below runs from the repo root.

## Launch

```bash
.agents/skills/verify-pertier/scripts/launch.sh
```

It starts `vp dev` on `127.0.0.1:5199` and a headless Edge with its own profile, with CDP on `127.0.0.1:9339`. Ready when it prints `ready app=http://localhost:5199/ cdp=127.0.0.1:9339`. Override the ports with `PERTIER_APP_PORT` and `PERTIER_CDP_PORT`, and pass the same values to every later command. With different ports, two instances run side by side. It refuses to start while `.verify/dev.pid` exists, so run cleanup first.

## Doctor

```bash
.agents/skills/verify-pertier/scripts/doctor.sh
```

Read-only. Every line must say `ok`: the dev server pid is alive, the port serves the `pertier` page, the relay pid is alive (WSL only), the browser answers over CDP and it has a page target. Run it first whenever a drive command fails.

## Drive

`scripts/drive.mjs` sends raw CDP commands. Each call is one action, and clicks and typing go through real mouse and keyboard events.

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open                           # navigate to /, wait for load, print the URL
node $D open "/?plan=Claude%20Ultra"   # Git Bash rewrites a path argument unless it holds a query
node $D wait '[data-testid="x"]'       # wait for a visible match
node $D click 'aside button :: Claude Ultra'  # " :: text" keeps matches with a line equal to it
node $D click 'button[aria-pressed]'   # real click at the element center
node $D type 'input[type=search]' opus # click, then replace the field's text
node $D press Escape                   # Enter, Escape, Tab, ArrowUp, ArrowDown, Slash
node $D text main                      # print innerText
node $D count '[data-testid="row"]'    # print the number of visible matches
node $D eval 'location.search'         # print a JSON value
node $D shot .verify/evidence/<run>/name.png
```

For a phone-width check, set `PERTIER_VIEWPORT=390x844` on every command of that run. Each command applies it again because the override ends when the command's CDP session closes.

Selectors come from the feature files in `features/`. Prefer `aria-label`, `aria-pressed`, `data-testid` and visible text over classes.

## Evidence

Save screenshots and command output under `.verify/evidence/<run-name>/`. Git ignores the folder, and cleanup never touches it. A proof must:

- drive the real user path, meaning clicks and typing in the page. Never set React state or localStorage directly.
- capture the action and the state after it, such as a screenshot after each selection plus the `text` or `count` output that shows the numbers changed.
- check computed numbers against `node .agents/skills/verify-pertier/scripts/expected.mjs "<plan name>"`, which recomputes them from `src/data/generated.ts` without the app's code.

## Cleanup

```bash
.agents/skills/verify-pertier/scripts/cleanup.sh
```

It closes the browser over CDP, kills the relay and dev server process trees it started from their pid files, then kills any leftover `msedge.exe` whose command line contains `verify-pertier`. It removes the pid and log files and keeps `.verify/evidence/` and the browser profile.

## Machines

`scripts/env.sh` picks the route and sources its file. Both routes start Microsoft Edge on Windows, headless, with a profile under `%LOCALAPPDATA%\verify-pertier\profile`.

- Windows, from Git Bash (`scripts/windows.sh`). Proven on Windows 11. `Start-Process` starts the dev server through `cmd.exe` and Edge, both hidden, so they outlive the calling shell. Edge listens on `PERTIER_CDP_PORT` itself, with no relay. `dev.pid` holds a Windows PID, and cleanup ends its tree with `taskkill /T`.
- WSL (Ubuntu, `scripts/wsl.sh`). Edge picks a free port and `cdp-relay.mjs` forwards it. Read [wsl.md](wsl.md) when a WSL launch or cleanup fails.

On plain Linux every script exits with a message, because that route is not proven yet. Run `/maintain-verification-skill` there to add it.

## Features

[features/README.md](features/README.md) lists every user-facing feature and how to prove it.
