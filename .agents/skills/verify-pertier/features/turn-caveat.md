# Turn caveat

A turn is whatever people usually ask a model for, so it isn't the same amount of work on every model. The two turn views say so, and flag the picks where that flips the answer.

## Sub-features

- Note under the description on Cost per turn and Turns per month: "A turn isn't the same amount of work on every model. ..." Its "Tasks per month" button switches to that view and keeps the picked plans and models.
- Flag below the note, only when two picked models rank differently by turns and by tasks at the same effort. It reads "<A> gives <N>x the turns of <B> here, but <B> gets through more tasks: <tasks B> a month vs <tasks A> at <effort> effort. See tasks". "See tasks" switches to Tasks per month.
- Each model counts its best picked plan, and both sides must lead by at least 1.2x, so near ties stay quiet. When several pairs qualify, the one with the biggest smaller lead wins.
- The flag follows the Reasoning toggles, the model and plan picks and "Count limit resets".
- Neither note nor flag shows on Cost per task or Tasks per month.

## How to get to it (user POV)

- Open Cost per turn or Turns per month. The note shows even with nothing picked.
- For the flag, pick plans and models that disagree, such as Claude Pro, Google AI Pro and ChatGPT Plus with Opus 5.5, Gemini 4 Neon and GPT-6.3 Astra.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node .agents/skills/verify-pertier/scripts/expected.mjs "Google AI Pro"
node .agents/skills/verify-pertier/scripts/expected.mjs "ChatGPT Plus"
node $D open '/?view=turns&model=claude-opus-5.5&model=gemini-4-neon&model=gpt-6.3-astra&plan=Claude+Pro&plan=Google+AI+Pro&plan=ChatGPT+Plus'
node $D text '[data-testid="turn-note"]'
node $D text '[data-testid="mismatch-note"]'
node $D shot .verify/evidence/<run>/flag.png
node $D click 'aside button :: low'
node $D count '[data-testid="mismatch-note"]'
node $D click 'aside button :: low'
node $D click '[data-testid="mismatch-note"] button'
node $D eval 'location.search'
node $D count '[data-testid="turn-note"]'
node $D count '[data-testid="mismatch-note"]'
node $D click 'nav[aria-label="Views"] button :: Cost per turn'
node $D click '[data-testid="turn-note"] button'
node $D eval 'location.search'
```

Proof: the flag's turns multiple and task counts match `turnsPerMonth` and `tasksPerMonth` from `expected.mjs` for the named models and effort, rounded the way the page shows them. With these picks, turning off low hides the flag, because Astra's task lead at medium, high and xhigh is only 1.05x, 1.04x and 1.07x, and turning low back on brings it back. Both buttons land on `view=tasks` with the same `plan` and `model` params, and the task view shows neither note nor flag.

## Gotchas

- `expected.mjs` prints one plan at a time. A model sold on several picked plans uses its largest count.
