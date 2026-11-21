# Plan picker

The user picks the subscription they pay for. Plans are grouped by seller, each with its monthly fee. The selected plan drives every number on the page.

## Sub-features

- Grouped list. A seller heading such as "OpenAI" or "Anthropic", then that seller's plans, cheapest first.
- Search. Typing in "Find plans" filters on seller and plan name. With no match it shows `No plan matches "<query>".`
- `/` focuses the search box from anywhere outside a text field.
- The selection goes into the URL as `?plan=<name>`, and opening that URL restores it.
- With no `?plan=`, the page opens on the plan that sells the most models (Droid Max in the 2026-11-21 snapshot).
- On phones (below 768px) the list collapses behind a "Plan <name>" toggle at the top. Picking a plan closes it.

## How to get to it (user POV)

- Click a plan in the right sidebar.
- Type in "Find plans", or press `/` first.
- Open `/?plan=ChatGPT%20Pro%20500`.
- On a phone, tap "Plan ..." under the header.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open /
node $D type 'input[aria-label="Find plans"]' 'pro 500'
node $D count '[data-testid="plan"]'
node $D click '[data-testid="plan"] :: ChatGPT Pro 500'
node $D text h1
node $D eval 'location.search'
node $D shot .verify/evidence/<run>/plan-picked.png
node $D open '/?plan=Claude%20Ultra'
node $D text h1
PERTIER_VIEWPORT=390x844 node $D click 'aside button[aria-expanded]'
PERTIER_VIEWPORT=390x844 node $D click '[data-testid="plan"] :: Claude Max 5x'
PERTIER_VIEWPORT=390x844 node $D eval 'document.querySelector("aside button[aria-expanded]").getAttribute("aria-expanded")'
```

Proof: the search for "pro 500" leaves 1 plan. After the click, `h1` reads "ChatGPT Pro 500 · $500/mo" and `location.search` is `?plan=ChatGPT+Pro+500`. Opening `?plan=Claude%20Ultra` shows "Claude Ultra · $200/mo". On a phone the toggle opens the list, and picking a plan sets `aria-expanded` back to `"false"`.

## Gotchas

- `/` does nothing while focus is in an input. Run `press /` right after `open`.
- The search box is `type="search"`, so `press Escape` clears it in Edge.
