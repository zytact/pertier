# Saved comparisons

A "Comparisons" section above "Plans" in the sidebar saves the current plan and model selection under a name, in this browser's `localStorage` under `pertier:comparisons`. Clicking a saved comparison applies its plans and models in one step. View, reasoning efforts and limit resets stay as they are.

## Sub-features

- "Save" (`aria-label="Save this comparison"`) opens a name field (`aria-label="Comparison name"`). Enter or "Add" saves, and Escape or "Cancel" closes it and returns focus to "Save". "Save" and "Add" are disabled while the Models list shows no selected model, which includes having no plan selected, and "Add" is also disabled while the name is blank.
- With nothing saved, the section explains what it does.
- Saving a name that already exists, ignoring case, replaces that comparison in place.
- When every plan or every model is selected, the comparison stores "all" for it, so it picks up plans or models a later snapshot adds.
- The row whose plans and models equal the current selection has a filled dot and `aria-pressed="true"`. Any manual toggle clears it.
- Applying a comparison rewrites the `plan=` and `model=` URL parameters the same way the checklists do. It skips ids the current snapshot no longer has.
- The pencil (`aria-label="Rename <name>"`) turns the row into a name field (`aria-label="New name for <name>"`) filled with the current name. Enter or "Rename" keeps the new name, Escape keeps the old one, and focus returns to the pencil. "Rename" is disabled while the name is blank or another comparison has it, ignoring case.
- "×" (`aria-label="Delete <name>"`) deletes a comparison without asking.
- On phones, applying a comparison closes the sidebar toggle.

## How to get to it (user POV)

- Pick plans and models, click "Save" next to "Comparisons", type a name and press Enter.
- Click a saved comparison to apply it, its pencil to rename it, or its "×" to delete it.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
ROWS='[...document.querySelectorAll("[data-testid=comparison]")].map((b) => b.innerText + ":" + b.getAttribute("aria-pressed"))'
node $D open /
while [ "$(node $D count '[data-testid="comparison"]')" != 0 ]; do node $D click 'button[aria-label^="Delete "]'; done
node $D click 'button[aria-label="Select no plans"]'
node $D click '[data-testid="plan"] :: Claude Pro'
node $D click '[data-testid="plan"] :: Google AI Pro'
node $D click '[data-testid="plan"] :: ChatGPT Plus'
node $D click 'button[aria-label="Select no models"]'
node $D click '[data-testid="model"] :: Opus 5.5'
node $D click '[data-testid="model"] :: Gemini 4 Neon'
node $D click '[data-testid="model"] :: GPT-6.2 Sol'
node $D click 'button[aria-label="Save this comparison"]'
node $D type 'input[aria-label="Comparison name"]' Usual
node $D press Enter
node $D eval "$ROWS"
node $D click 'button[aria-label="Select all plans"]'
node $D open /
node $D eval "$ROWS"
node $D click '[data-testid="comparison"] :: Usual'
node $D eval '[location.search, [...document.querySelectorAll("[data-testid=plan-section]")].map((s) => s.getAttribute("aria-label") + " => " + [...s.querySelectorAll("[data-testid=model-row] h3")].map((h) => h.textContent).join(","))]'
node $D shot .verify/evidence/<run>/applied.png
node $D click 'button[aria-label="Rename Usual"]'
node $D type 'input[aria-label="New name for Usual"]' Daily
node $D press Enter
node $D eval "[$ROWS, document.activeElement.getAttribute('aria-label')]"
node $D click 'button[aria-label="Delete Daily"]'
node $D count '[data-testid="comparison"]'
node $D click 'button[aria-label="Save this comparison"]'
node $D type 'input[aria-label="Comparison name"]' Usual
node $D press Enter
export PERTIER_VIEWPORT=390x844
node $D open /
node $D click 'aside button[aria-expanded]'
node $D click '[data-testid="comparison"] :: Usual'
node $D eval '[document.querySelector("aside button[aria-expanded]").getAttribute("aria-expanded"), document.querySelector("aside button[aria-expanded]").innerText]'
node $D shot .verify/evidence/<run>/phone-applied.png
unset PERTIER_VIEWPORT
```

Proof: right after saving, the rows read `["Usual:true"]`. After the reload with every plan selected they read `["Usual:false"]`. Clicking "Usual" brings back exactly the three plan sections, each showing only the picked models, and the URL carries the three `plan=` and three `model=` values. After the rename the rows read `["Daily:true"]` with focus on "Rename Daily". After "×" the count is 0. On a phone, applying the saved "Usual" closes the toggle, which reads `false` and "Plans 3 of <total> · Models 3 of <shown>".

## Gotchas

- Comparisons live in the browser profile, which `cleanup.sh` keeps, and every worktree on the same app port shares them. Leftovers from an earlier run would block the rename to "Daily", so the recipe deletes them first.
