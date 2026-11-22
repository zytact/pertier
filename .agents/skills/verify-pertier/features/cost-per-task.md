# Cost per task and tasks per month

Two tabs that work like "Cost per turn" and "Turns per month", but for one task instead of one turn. A task's API cost is Artificial Analysis' average Intelligence Index cost per task, the same default Priors uses for "Subscription cost per task". It's priced on a plan with the same share of API price as that model's turn, so the subsidy multiple matches across all four tabs. Model and effort rows that AA hasn't measured are left out of these tabs.

## Sub-features

- "Cost per task": the plan's cost of one task, plus `$X at API · Nx`.
- "Tasks per month": how many tasks the fee covers in compact form, plus `$Y a task`.
- The URL gets `?view=task` or `?view=tasks`.
- The description under the heading says only AA-measured models appear.

## How to get to it (user POV)

- Click "Cost per task" or "Tasks per month" in the header.
- Open `/?view=task` or `/?view=tasks`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node .agents/skills/verify-pertier/scripts/expected.mjs "Claude Ultra"
node $D open '/?plan=Claude+Ultra'
node $D click 'nav[aria-label="Views"] button :: Cost per task'
node $D eval 'location.search'
node $D eval '[...document.querySelectorAll("[data-testid=model-row] h3")].map((h) => h.textContent)'
node $D text '[data-testid="model-row"] :: Opus 5.5'
node $D shot .verify/evidence/<run>/cost-per-task.png
node $D click 'nav[aria-label="Views"] button :: Tasks per month'
node $D text '[data-testid="model-row"] :: Opus 5.5'
node $D open '/?plan=Claude+Ultra&view=tasks'
node $D eval 'document.querySelector("nav[aria-label=Views] button[aria-pressed=true]").textContent'
```

Proof: the URL holds `view=task`. The models listed are exactly those whose `planUsdPerTask` in `expected.mjs` is not `-`. Opus 5.5's values match `planUsdPerTask`, and on "Tasks per month" they match `tasksPerMonth` in compact form. In the 2026-11-21 snapshot, Opus 5.5 low reads `$0.017` and `11.5K`. Opening `view=tasks` presses "Tasks per month".

## Gotchas

- The `· N users` note still refers to T3 Code turns, since the price share comes from turn data.
