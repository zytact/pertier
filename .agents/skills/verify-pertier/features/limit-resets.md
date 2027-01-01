# Limit resets

A "Count limit resets" checkbox under "Limits" in the sidebar, off by default. When on, each plan whose seller granted early limit resets in the 30 days before the snapshot gets that much more allowance, so its cost per turn or task drops and its turns or tasks per month rise by the seller's boost. `scripts/limit-resets.ts` computes the boost with Priors' method from the snapshot's `planResets`. Only Anthropic, Google and OpenAI have reset data today. Other plans don't change.

## Sub-features

- The checkbox, with a hint naming the sellers that have reset data.
- `?resets=on` in the URL while it is checked.
- A note under the view description, only while checked: each seller's reset count and boost such as `1.35x`, plus `(1.47x for Fable models)` on Anthropic.
- The footer names and links each reset source once.

## How to get to it (user POV)

- Click "Count limit resets" in the sidebar. On a phone, open the "Plans" toggle first.
- Open any view with `?resets=on`.

## Driving it with drive.mjs

```bash
D=".agents/skills/verify-pertier/scripts/drive.mjs"
node .agents/skills/verify-pertier/scripts/expected.mjs "Claude Ultra" --resets
node $D open '/?plan=Claude+Ultra&model=claude-opus-5.5'
node $D click 'label :: Count limit resets'
node $D eval 'location.search'
node $D text '[data-testid="reset-note"]'
node $D text '[data-testid="model-row"] :: Opus 5.5'
node $D shot .verify/evidence/<run>/limit-resets.png
node $D open '/?plan=SuperGrok+Heavy%2C+legacy&model=grok-4.6&resets=on'
node $D text '[data-testid="model-row"]'
```

Proof: the URL holds `resets=on`, the note names Anthropic, Google and OpenAI with the boosts in `src/data/generated.ts` under `resets`, and Opus 5.5's values match `expected.mjs "Claude Ultra" --resets`. SuperGrok Heavy, legacy shows the same values as `expected.mjs "SuperGrok Heavy, legacy"` without `--resets`, because xAI has no reset data. In the 2026-11-27 snapshot, Anthropic's boost is 1.35x, Google's is 1.12x and OpenAI's is 1.58x.

## Gotchas

- The boost depends on the snapshot time, so it changes on every daily refresh even when no reset happened.
