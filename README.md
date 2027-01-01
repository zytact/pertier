# pertier

Pick the AI subscriptions you pay for, or are thinking about, and pertier shows what one turn of each model costs you on that plan. It compares that against the API price, so you can see which plans subsidize which models and by how much.

It is one static page. There is no backend. The numbers come from a snapshot that a scheduled job refreshes every day.

## What it shows

- Cost per turn and turns per month for every model a plan includes
- Cost per task and tasks per month, using FrontierCode 2.0 task costs
- Filters for plans, models and reasoning effort
- An option to count limit resets, which stretch a plan's monthly allowance

Every filter lives in the URL, so a link reproduces the exact view.

## Data

`pnpm refresh` runs [`scripts/refresh-data.ts`](scripts/refresh-data.ts). It pulls the dataset from the [Priors API](https://mypriors.com/docs) and limit resets for Google plans from [antigravityreset.net](https://antigravityreset.net/), validates both with ArkType and writes [`src/data/generated.ts`](src/data/generated.ts). Priors combines average turn sizes from T3 Code telemetry, task costs from Artificial Analysis and plan allowances from Real API Pricing.

The numbers are estimates built on averages. Your own turns may be bigger or smaller.

## Development

You need [Vite+](https://viteplus.dev/) (`vp`) and pnpm.

```bash
pnpm install
vp dev
```

Before you open a PR, run:

```bash
vp check
vp test run
```

CI runs both plus `pnpm build` on every pull request. Pushes to `main` and the daily refresh deploy to Vercel.

## License

[MIT](LICENSE)
