# Reasoning filter

Toggles in the sidebar's "Reasoning" section hide or show each effort level (none, minimal, low, medium, high, xhigh, max, persistent, default). A hidden effort is struck through. The chart re-sorts on the efforts still shown and drops models with none left.

## Sub-features

- Toggles show only effort levels that exist in the data.
- When no shown effort exists on the plan, the chart reads "No model on this plan has the reasoning efforts you picked."

## How to get to it (user POV)

- Click an effort name under "Reasoning" in the sidebar. On a phone, open the "Plan" toggle first.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open '/?plan=ChatGPT%20Pro%20500'
node $D count '[data-effort="low"]'
node $D click '[data-testid="effort-toggle"] :: low'
node $D count '[data-effort="low"]'
node $D eval 'document.querySelector("[data-testid=effort-toggle][aria-pressed=false]").textContent'
node $D shot .verify/evidence/<run>/no-low.png
```

Proof: the `low` count drops to 0 after the click and the toggle reports `aria-pressed="false"`. Hiding all efforts one by one ends in "No model on this plan has the reasoning efforts you picked."

## Gotchas

- None known.
