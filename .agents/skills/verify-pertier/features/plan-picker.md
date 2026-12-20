# Plan picker

The user picks which subscriptions to compare. Every plan starts selected. Clicking a plan toggles it, and "None" and "All" clear or fill the selection. The chart shows one section per selected plan, in sidebar order, on one shared bar scale.

## Sub-features

- Grouped list. A seller heading such as "OpenAI" or "Anthropic", then that seller's plans, cheapest first. A selected plan has normal text and a filled dot. An unselected plan is dimmed with a hollow dot.
- The count next to "Plans" reads "<selected> of <total>".
- "None" empties the selection and the chart reads "Pick a plan in the sidebar." "All" selects every plan. Each button is disabled when it would change nothing.
- Search. Typing in "Find plans" filters the list on seller and plan name. With no match it shows `No plan matches "<query>".` Search does not change the selection.
- `/` focuses the search box from anywhere outside a text field.
- The selection goes into the URL as repeated `plan=` parameters. With every plan selected, the URL has no `plan=`. Opening a link restores its plans. A link whose plans are all unknown falls back to every plan.
- On phones (below 768px) the list collapses behind a "Plans <n> of <total> · Models <n> of <total>" toggle at the top. It stays open while you toggle plans.

## How to get to it (user POV)

- Click plans in the right sidebar, or "None" and "All" next to the "Plans" heading.
- Type in "Find plans", or press `/` first.
- Open `/?plan=ChatGPT+Pro+500&plan=Claude+Ultra`.
- On a phone, tap "Plans ..." under the header.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open
node $D text '[data-testid="plan-count"]'
node $D click 'button[aria-label="Select no plans"]'
node $D text main
node $D click '[data-testid="plan"] :: ChatGPT Pro 500'
node $D click '[data-testid="plan"] :: Claude Ultra'
node $D eval '[...document.querySelectorAll("[data-testid=plan-section] h2")].map((h) => h.textContent)'
node $D eval 'location.search'
node $D shot .verify/evidence/<run>/two-plans.png
node $D click '[data-testid="plan"] :: Claude Ultra'
node $D count '[data-testid="plan-section"]'
node $D open '/?plan=Claude+Ultra&plan=Cursor+Ultra%2C+legacy'
node $D eval '[...document.querySelectorAll("[data-testid=plan-section] h2")].map((h) => h.textContent)'
node $D click 'button[aria-label="Select all plans"]'
node $D eval 'location.search'
PERTIER_VIEWPORT=390x844 node $D text 'aside button[aria-expanded]'
```

Proof: the count starts at "64 of 64" (in the 2026-11-21 snapshot) with 64 plan sections. After "None" the count is "0 of 64" and the chart asks you to pick a plan. Picking two plans shows exactly those two sections, in sidebar order, and the URL is `?plan=ChatGPT+Pro+500&plan=Claude+Ultra`. Clicking a selected plan removes its section. The link with a comma in a plan name restores both plans. "All" brings back every plan and clears the URL.

## Gotchas

- A plan section only appears when the plan has rows for the shown reasoning efforts, so the section count can be lower than the selected count.
- `/` does nothing while focus is in an input. Run `press Slash` right after `open`.
