# Feature map

One file per user-facing feature of pertier. Each says how a user reaches the feature, how to drive it and what proves it works.

| Feature                           | File                                           | Entry points                                                                                                               |
| --------------------------------- | ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------- |
| Plan picker                       | [plan-picker.md](plan-picker.md)               | Sidebar "Plans" list with "All" and "None", "Find plans" search, `/` shortcut, repeated `?plan=` URL, phone "Plans" toggle |
| Model filter                      | [model-filter.md](model-filter.md)             | Sidebar "Models" list with "All" and "None", "Find models" search, repeated `?model=` URL                                  |
| Saved comparisons                 | [saved-comparisons.md](saved-comparisons.md)   | Sidebar "Comparisons" section with "Save", name field, saved rows, the rename pencil and "×", phone "Plans" toggle         |
| Cost per turn                     | [cost-per-turn.md](cost-per-turn.md)           | "Cost per turn" tab (default), `?view=cost`                                                                                |
| Turns per month                   | [turns-per-month.md](turns-per-month.md)       | "Turns per month" tab, `?view=turns`                                                                                       |
| Turn caveat                       | [turn-caveat.md](turn-caveat.md)               | Note and "Tasks per month" button on the turn views, mismatch flag with "See tasks"                                        |
| Cost per task and tasks per month | [cost-per-task.md](cost-per-task.md)           | "Cost per task" and "Tasks per month" tabs, `?view=task`, `?view=tasks`                                                    |
| Reasoning filter                  | [reasoning-filter.md](reasoning-filter.md)     | Sidebar "Reasoning" toggles                                                                                                |
| Limit resets                      | [limit-resets.md](limit-resets.md)             | Sidebar "Count limit resets" checkbox, `?resets=on`                                                                        |
| Theme                             | [theme.md](theme.md)                           | Sun button in the header                                                                                                   |
| Author attribution                | [author-attribution.md](author-attribution.md) | Header GitHub source link, footer `Made with ❤️ by Arnab` link to `https://zytact.com`                                     |

A proof covers every entry point its feature lists. `scripts/expected.mjs "<plan name>"` prints the numbers the page should show for a plan, computed straight from `src/data/generated.ts`.
