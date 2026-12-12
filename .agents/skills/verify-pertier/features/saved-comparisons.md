# Saved comparisons

A "Comparisons" section above "Plans" in the sidebar saves the current plan and model selection under a name, in this browser's `localStorage` under `pertier:comparisons`. Clicking a saved comparison applies its plans and models in one step. View, reasoning efforts and limit resets stay as they are.

## Sub-features

- "Save" (`aria-label="Save this comparison"`) opens a name field (`aria-label="Comparison name"`). Enter or "Add" saves, and Escape or "Cancel" closes it and returns focus to "Save". "Save" and "Add" are disabled while no plan or no model is selected, and "Add" is also disabled while the name is blank.
- With nothing saved, the section explains what it does.
- Saving a name that already exists, ignoring case, replaces that comparison in place.
- A selection with every plan or every model selected is stored as "all", so plans or models a later snapshot adds are included.
- The row whose plans and models equal the current selection has a filled dot and `aria-pressed="true"`. Any manual toggle clears it.
- Applying a comparison rewrites the `plan=` and `model=` URL parameters the same way the checklists do. Ids missing from the current snapshot are skipped.
- The pencil (`aria-label="Rename <name>"`) turns the row into a name field (`aria-label="New name for <name>"`) filled with the current name. Enter or "Rename" keeps the new name, Escape keeps the old one, and focus returns to the pencil. "Rename" is disabled while the name is blank or another comparison has it, ignoring case.
- "×" (`aria-label="Delete <name>"`) deletes a comparison without asking.
- On phones, applying a comparison closes the sidebar toggle.

## How to get to it (user POV)

- Pick plans and models, click "Save" next to "Comparisons", type a name and press Enter.
- Click a saved comparison to apply it, its pencil to rename it, or its "×" to delete it.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node $D open /
node $D click 'button[aria-label="Select no plans"]'
node $D click '[data-testid="plan"] :: Claude Pro'
node $D click '[data-testid="plan"] :: Google AI Pro'
node $D click '[data-testid="plan"] :: ChatGPT Plus'
node $D click 'button[aria-label="Select no models"]'
node $D click '[data-testid="model"] :: Opus 5.5'
node $D click '[data-testid="model"] :: GPT-6.2 Sol'
node $D click 'button[aria-label="Save this comparison"]'
node $D type 'input[aria-label="Comparison name"]' Usual
node $D press Enter
node $D eval 'document.querySelector("[data-testid=comparison]").getAttribute("aria-pressed")'
node $D click 'button[aria-label="Select all plans"]'
node $D open /
node $D click '[data-testid="comparison"] :: Usual'
node $D eval '[location.search, [...document.querySelectorAll("[data-testid=plan-section] h2")].map((h) => h.textContent)]'
node $D shot .verify/evidence/<run>/applied.png
node $D click 'button[aria-label="Rename Usual"]'
node $D type 'input[aria-label="New name for Usual"]' Daily
node $D press Enter
node $D eval '[[...document.querySelectorAll("[data-testid=comparison]")].map((b) => b.innerText), document.activeElement.getAttribute("aria-label")]'
node $D click 'button[aria-label="Delete Daily"]'
node $D count '[data-testid="comparison"]'
```

Proof: right after saving, the "Usual" row is pressed. After the reload with every plan selected it is not pressed. Clicking it brings back exactly the three plan sections, each showing only the picked models, the URL carries the three `plan=` and two `model=` values, and the row is pressed again. After the rename the row reads "Daily", still pressed, with focus on "Rename Daily". After "×" no comparison row is left.

## Gotchas

- Comparisons live in the headless browser's own profile, so they survive `open` but not `cleanup.sh`.
