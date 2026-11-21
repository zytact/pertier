# Theme

The sun button in the header switches between light and dark. The page starts in the system theme. The choice is stored in `localStorage` and applied before first paint on the next load.

## Sub-features

- `aria-label` reads "Switch to light mode" or "Switch to dark mode".
- `<html data-theme>` holds the explicit choice.

## How to get to it (user POV)

- Click the sun button at the right of the header.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open /
node $D eval 'getComputedStyle(document.body).backgroundColor'
node $D click 'button[aria-label^="Switch to"]'
node $D eval '[document.documentElement.dataset.theme, getComputedStyle(document.body).backgroundColor]'
node $D shot .verify/evidence/<run>/theme-toggled.png
node $D open /
node $D eval 'document.documentElement.dataset.theme'
```

Proof: the background flips between `rgb(0, 0, 0)` and `rgb(255, 255, 255)`, `data-theme` holds the new value, and it survives the reload.

## Gotchas

- The headless Edge on WSL reports a dark system theme, so with no stored choice the first click goes to light.
- The profile keeps `localStorage` between runs. Expect the last run's theme on the first load.
