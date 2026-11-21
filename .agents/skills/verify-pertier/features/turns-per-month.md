# Turns per month

The same rows as Cost per turn, but each bar shows how many average turns the plan's monthly fee covers. The detail text gives the plan's cost of one turn.

## Sub-features

- Value in compact form, such as `12.7K`.
- Detail: `$0.0157 a turn`.
- The URL gets `?view=turns`.

## How to get to it (user POV)

- Click "Turns per month" in the header.
- Open `/?view=turns`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open '/?plan=ChatGPT%20Pro%20500'
node $D click 'nav[aria-label="Views"] button :: Turns per month'
node $D eval 'location.search'
node $D text '[data-testid="model-row"]'
node $D shot .verify/evidence/<run>/turns.png
node $D open '/?plan=ChatGPT%20Pro%20500&view=turns'
node $D eval 'document.querySelector("nav[aria-label=Views] button[aria-pressed=true]").textContent'
```

Proof: after the click, `location.search` includes `view=turns`, the first row's values match `turnsPerMonth` from `expected.mjs "ChatGPT Pro 500"` in compact form, and opening the `view=turns` URL presses "Turns per month".

## Gotchas

- None known.
