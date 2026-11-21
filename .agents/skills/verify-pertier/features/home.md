# Home page

The page at `/`. It is still the Vite starter page, with a "Get started" heading and a counter button.

## Sub-features

- The counter button counts clicks.

## How to get to it (user POV)

- Open `/`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open /
node $D text h1
node $D click button.counter
node $D text button.counter
node $D shot .verify/evidence/home/after-click.png
```

Proof: `h1` reads "Get started" and the button reads "Count is 1" after one click.

## Gotchas

- None known.
