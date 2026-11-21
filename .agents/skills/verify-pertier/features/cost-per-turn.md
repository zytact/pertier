# Cost per turn

The default view. For the chosen plan, each model it sells gets one bar per reasoning effort. The bar shows what an average T3 Code turn uses up of the plan, in dollars. Next to it is what the same turn costs at API prices and the subsidy multiple. Models are sorted by their cheapest shown effort.

## Sub-features

- Value: the plan's cost of one turn, `$0.0157` style.
- Detail: `$0.83 at API · 53x`, plus `· N users` when fewer than 100 users back the figure.
- `· low confidence allowance` (or preliminary or assumed) next to a model whose plan allowance is uncertain.
- Models priced as a share of API cost show up too, such as Fable 5.2 on Claude Ultra.

## How to get to it (user POV)

- Open `/`. This is the view it starts on.
- Click "Cost per turn" in the header, or open `/?view=cost`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node .agents/skills/verify-pertier/scripts/expected.mjs "Claude Ultra"
node $D open '/?plan=Claude%20Ultra'
node $D click 'nav[aria-label="Views"] button :: Cost per turn'
node $D count '[data-testid="model-row"]'
node $D text '[data-testid="model-row"] :: Fable 5.2'
node $D eval '[...document.querySelectorAll("[data-testid=model-row] h3")].map((h) => h.textContent)'
node $D shot .verify/evidence/<run>/cost-per-turn.png
```

Proof: the number of model rows equals the model count from `expected.mjs`. Each value shown equals `planUsdPerTurn` from `expected.mjs` at the same precision. The Fable 5.2 row is there. The first model in the list has the smallest `planUsdPerTurn` among the shown efforts.

## Gotchas

- The page shows values under $1 to two significant figures and values of $1 or more to two decimals. `expected.mjs` rounds to the same precision, but it can differ by one in the last digit on an exact half.
