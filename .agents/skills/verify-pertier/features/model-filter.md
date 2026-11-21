# Model filter

A "Models" checklist under "Plans" in the sidebar narrows every plan section to the models you pick. It lists only models sold by at least one selected plan, grouped by lab, with the lab colour as the dot. Every model starts selected.

## Sub-features

- The count reads "<selected shown> of <shown>". It counts only the models the selected plans sell.
- "All" (`aria-label="Select all models"`) and "None" (`aria-label="Select no models"`) select every model or none. With no model picked, the chart reads "Pick a model in the sidebar."
- "Find models" filters the list on lab and model name.
- The selection goes into the URL as repeated `model=<model id>` parameters, and with every model selected the URL has none. Opening a link restores the selection.
- On desktop, Plans and Models each scroll inside their own box, so both stay on screen.

## How to get to it (user POV)

- Click models under "Models" in the sidebar. On a phone, open the "Plans ... · Models ..." toggle first.
- Open `/?plan=ChatGPT+Pro+500&plan=Claude+Ultra&model=claude-opus-5.5&model=gpt-6.2-sol`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open '/?plan=ChatGPT+Pro+500&plan=Claude+Ultra'
node $D text '[data-testid="model-count"]'
node $D click 'button[aria-label="Select no models"]'
node $D eval 'document.querySelector("main p.py-16")?.textContent'
node $D click '[data-testid="model"] :: Opus 5.5'
node $D click '[data-testid="model"] :: GPT-6.2 Sol'
node $D eval '[...document.querySelectorAll("[data-testid=plan-section]")].map((s) => s.querySelector("h2").textContent + " => " + [...s.querySelectorAll("[data-testid=model-row] h3")].map((h) => h.textContent).join(","))'
node $D eval 'location.search'
node $D shot .verify/evidence/<run>/models.png
node $D type 'input[aria-label="Find models"]' opus
node $D count '[data-testid="model"]'
node $D click 'button[aria-label="Select all models"]'
node $D eval 'location.search'
```

Proof: with those two plans the count reads "19 of 19" (in the 2026-11-21 snapshot). "None" shows "Pick a model in the sidebar." After picking Opus 5.5 and GPT-6.2 Sol, Claude Ultra shows only Opus 5.5, ChatGPT Pro 500 shows only GPT-6.2 Sol, and the URL carries both `model=` ids. "All" drops `model=` from the URL.

## Gotchas

- A model that no selected plan sells stays in the selection but is hidden from the list, so the count can read "2 of 19" while the URL holds more ids.
