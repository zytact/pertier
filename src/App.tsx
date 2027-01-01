import { useState } from "react";
import { Checklist } from "./Checklist.tsx";
import { visibleColor } from "./color.ts";
import { Comparisons } from "./Comparisons.tsx";
import { CostChart } from "./CostChart.tsx";
import { costsOnPlan } from "./cost.ts";
import { EFFORTS, type EffortLevel, type LimitResets } from "./data/types.ts";
import { perTier as data } from "./data/generated.ts";
import { formatCount, formatFee, formatMultiple } from "./format.ts";
import { findMismatch } from "./mismatch.ts";
import { readParams, useUrlSelection, writeParams } from "./selection.ts";
import { ThemeToggle } from "./ThemeToggle.tsx";
import { TASKS_VIEW, VIEWS, type View } from "./view.ts";

const efforts = EFFORTS.filter((effort) =>
  data.models.some((model) => model.efforts.some((entry) => entry.effort === effort)),
);

const allPlans = data.plans.map((plan) => plan.name);
const multiple = (boost: number) => `${boost.toFixed(2)}x`;

const fableNote = (entry: LimitResets) => {
  const [fableBoost] = Object.values(entry.boostByModel);
  return fableBoost === undefined ? "" : ` (${multiple(fableBoost)} for Fable models)`;
};

const listFormat = new Intl.ListFormat("en-US");
const resetSellers = listFormat.format(data.resets.map((entry) => entry.seller));
const resetSources = listFormat.formatToParts(
  new Set(data.resets.flatMap((entry) => entry.sources)),
);
const allModels = data.models.map((model) => model.id);

const planItems = data.plans.map((plan) => ({
  key: plan.name,
  label: plan.name,
  group: plan.seller,
  detail: formatFee(plan.feeUsd),
}));

export default function App() {
  const plans = useUrlSelection("plan", allPlans);
  const models = useUrlSelection("model", allModels);
  const [view, setView] = useState<View>(
    () => VIEWS.find((entry) => entry.id === readParams("view")[0]) ?? VIEWS[0],
  );
  const [shownEfforts, setShownEfforts] = useState(() => new Set<EffortLevel>(efforts));
  const [pickerOpen, setPickerOpen] = useState(false);
  const [countResets, setCountResets] = useState(() => readParams("resets")[0] === "on");

  const selectView = (next: View) => {
    setView(next);
    writeParams("view", [next.id]);
  };

  const toggleResets = () => {
    setCountResets(!countResets);
    writeParams("resets", countResets ? [] : ["on"]);
  };

  const toggleEffort = (effort: EffortLevel) =>
    setShownEfforts((current) => {
      const next = new Set(current);
      if (!next.delete(effort)) next.add(effort);
      return next;
    });

  const modelsOnPlans = new Set(
    data.prices.filter((price) => plans.selected.has(price.plan)).map((price) => price.modelId),
  );
  const modelItems = data.models
    .filter((model) => modelsOnPlans.has(model.id))
    .toSorted((a, b) => a.lab.localeCompare(b.lab))
    .map((model) => ({
      key: model.id,
      label: model.name,
      group: model.lab,
      color: visibleColor(model.color),
    }));

  const shownModelCount = modelItems.filter((item) => models.selected.has(item.key)).length;

  const shownPlans = data.plans.filter((plan) => plans.selected.has(plan.name));
  const filters = { efforts: shownEfforts, models: models.selected, countResets };
  const mismatch = view.unit === "turn" ? findMismatch(data, shownPlans, filters) : undefined;

  const sections = shownPlans
    .map((plan) => ({
      plan,
      rows: costsOnPlan(data, plan, { ...filters, unit: view.unit }),
    }))
    .filter(({ rows }) => rows.length > 0);
  const max = Math.max(
    ...sections.flatMap(({ rows }) => rows.flatMap((row) => row.efforts.map(view.measure))),
  );

  return (
    <div className="flex min-h-dvh flex-col">
      <header className="flex flex-wrap items-center gap-x-8 border-b border-line px-4 md:h-[60px] md:flex-nowrap md:px-7">
        <a href="/" className="flex h-[60px] items-center text-[26px] font-medium tracking-tight">
          <span className="text-fg-2">per</span>
          <span>tier</span>
        </a>
        <nav
          aria-label="Views"
          className="order-last -mx-4 flex w-[calc(100%+2rem)] gap-6 overflow-x-auto border-t border-line px-4 md:order-none md:mx-0 md:h-full md:w-auto md:border-0 md:px-0"
        >
          {VIEWS.map((entry) => (
            <button
              key={entry.id}
              type="button"
              aria-pressed={view.id === entry.id}
              onClick={() => selectView(entry)}
              className={`h-12 shrink-0 border-b-2 text-sm transition-colors md:h-full ${view.id === entry.id ? "border-accent text-fg" : "border-transparent text-fg-2 hover:text-fg"}`}
            >
              {entry.label}
            </button>
          ))}
        </nav>
        <div className="ml-auto flex items-center gap-1">
          <a
            href="https://github.com/zytact/pertier"
            aria-label="View source on GitHub"
            target="_blank"
            rel="noopener noreferrer"
            className="flex size-8 items-center justify-center rounded-md text-fg-2 hover:bg-hover hover:text-fg"
          >
            <svg aria-hidden viewBox="0 0 16 16" className="size-4 fill-current">
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M8 0C3.58 0 0 3.58 0 8C0 11.54 2.29 14.53 5.47 15.59C5.87 15.66 6.02 15.42 6.02 15.21C6.02 15.02 6.01 14.39 6.01 13.72C4 14.09 3.48 13.23 3.32 12.78C3.23 12.55 2.84 11.84 2.5 11.65C2.22 11.5 1.82 11.13 2.49 11.12C3.12 11.11 3.57 11.7 3.72 11.94C4.44 13.15 5.59 12.81 6.05 12.6C6.12 12.08 6.33 11.73 6.56 11.53C4.78 11.33 2.92 10.64 2.92 7.58C2.92 6.71 3.23 5.99 3.74 5.43C3.66 5.23 3.38 4.41 3.82 3.31C3.82 3.31 4.49 3.1 6.02 4.13C6.66 3.95 7.34 3.86 8.02 3.86C8.7 3.86 9.38 3.95 10.02 4.13C11.55 3.09 12.22 3.31 12.22 3.31C12.66 4.41 12.38 5.23 12.3 5.43C12.81 5.99 13.12 6.7 13.12 7.58C13.12 10.65 11.25 11.33 9.47 11.53C9.76 11.78 10.01 12.26 10.01 13.01C10.01 14.08 10 14.94 10 15.21C10 15.42 10.15 15.67 10.55 15.59C13.71 14.53 16 11.53 16 8C16 3.58 12.42 0 8 0Z"
              />
            </svg>
          </a>
          <ThemeToggle />
        </div>
      </header>

      <div className="flex flex-1 flex-col md:flex-row">
        <aside className="border-b border-line md:order-last md:w-[280px] md:shrink-0 md:border-b-0 md:border-l">
          <button
            type="button"
            aria-expanded={pickerOpen}
            onClick={() => setPickerOpen((open) => !open)}
            className="flex w-full items-center justify-between px-4 py-3 text-sm md:hidden"
          >
            <span>
              <span className="text-fg-3">Plans </span>
              {plans.selected.size} of {allPlans.length}
              <span className="text-fg-3"> · Models </span>
              {shownModelCount} of {modelItems.length}
            </span>
            <span aria-hidden className="text-fg-3">
              {pickerOpen ? "▴" : "▾"}
            </span>
          </button>
          <div
            className={`flex-col gap-6 px-4 pb-6 md:sticky md:top-0 md:flex md:max-h-dvh md:overflow-y-auto md:px-5 md:pt-6 ${pickerOpen ? "flex" : "hidden"}`}
          >
            <section className="flex flex-col gap-2">
              <h2 className="text-[13px] font-semibold">Reasoning</h2>
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {efforts.map((effort) => {
                  const shown = shownEfforts.has(effort);
                  return (
                    <button
                      key={effort}
                      type="button"
                      data-testid="effort-toggle"
                      aria-pressed={shown}
                      onClick={() => toggleEffort(effort)}
                      className={shown ? "text-fg" : "text-fg-3 line-through"}
                    >
                      {effort}
                    </button>
                  );
                })}
              </div>
            </section>
            {data.resets.length > 0 && (
              <section className="flex flex-col gap-1">
                <h2 className="text-[13px] font-semibold">Limits</h2>
                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={countResets}
                    onChange={toggleResets}
                    className="accent-accent"
                  />
                  Count limit resets
                </label>
                <p className="text-xs text-fg-3">
                  Adds the early resets {resetSellers} granted in the 30 days before the snapshot.
                </p>
              </section>
            )}
            <Comparisons
              current={{ plans: plans.current, models: models.current }}
              canSave={shownModelCount > 0}
              isActive={(comparison) =>
                plans.matches(comparison.plans) && models.matches(comparison.models)
              }
              onApply={(comparison) => {
                plans.apply(comparison.plans);
                models.apply(comparison.models);
                setPickerOpen(false);
              }}
            />
            <Checklist
              title="Plans"
              noun="plan"
              testId="plan"
              items={planItems}
              selected={plans.selected}
              onToggle={plans.toggle}
              onSelectAll={plans.selectAll}
              onSelectNone={plans.selectNone}
              slashFocuses
            />
            <Checklist
              title="Models"
              noun="model"
              testId="model"
              items={modelItems}
              selected={models.selected}
              onToggle={models.toggle}
              onSelectAll={models.selectAll}
              onSelectNone={models.selectNone}
            />
          </div>
        </aside>

        <main className="flex min-w-0 flex-1 flex-col">
          <div className="flex-1 px-4 py-6 md:px-7">
            <div className="mb-8 flex flex-col gap-1">
              <h1 className="text-[19px] font-semibold">{view.label}</h1>
              <p className="max-w-[62ch] text-sm text-fg-2">
                {view.description} Models are sorted cheapest first within each plan, and every plan
                shares one scale.
              </p>
              {view.unit === "turn" && (
                <p data-testid="turn-note" className="max-w-[62ch] text-sm text-fg-2">
                  A turn isn't the same amount of work on every model. It's whatever people usually
                  ask that model for. To compare plans on the same job, see{" "}
                  <button
                    type="button"
                    onClick={() => selectView(TASKS_VIEW)}
                    className="text-fg underline underline-offset-2"
                  >
                    Tasks per month
                  </button>
                  .
                </p>
              )}
              {mismatch && (
                <p
                  data-testid="mismatch-note"
                  className="mt-2 max-w-[62ch] rounded-r-md border-l-2 border-warn bg-warn-surface px-3 py-2.5 text-sm"
                >
                  <span className="font-semibold">{mismatch.moreTurns.model.name}</span> gives{" "}
                  {formatMultiple(mismatch.moreTurns.turns / mismatch.moreTasks.turns)} the turns of{" "}
                  <span className="font-semibold">{mismatch.moreTasks.model.name}</span> here, but{" "}
                  {mismatch.moreTasks.model.name} gets through more tasks:{" "}
                  {formatCount(mismatch.moreTasks.tasks)} a month vs{" "}
                  {formatCount(mismatch.moreTurns.tasks)} at {mismatch.effort} effort.{" "}
                  <button
                    type="button"
                    onClick={() => selectView(TASKS_VIEW)}
                    className="underline underline-offset-2"
                  >
                    See tasks
                  </button>
                </p>
              )}
              {countResets && data.resets.length > 0 && (
                <p data-testid="reset-note" className="max-w-[62ch] text-sm text-fg-2">
                  Counting the early limit resets from the 30 days before the snapshot:{" "}
                  {data.resets
                    .map(
                      (entry) =>
                        `${entry.seller} granted ${entry.count} early ${entry.count === 1 ? "reset" : "resets"}, so its plans go ${multiple(entry.boost)} as far${fableNote(entry)}`,
                    )
                    .join("; ")}
                  . No lab announces a reset in advance, so this bets the next 30 days look like the
                  last.
                </p>
              )}
            </div>
            {sections.length === 0 ? (
              <p className="py-16 text-center text-sm text-fg-3">
                {plans.selected.size === 0
                  ? "Pick a plan in the sidebar."
                  : models.selected.size === 0
                    ? "Pick a model in the sidebar."
                    : view.unit === "task"
                      ? "Artificial Analysis hasn't run FrontierCode 2.0 on any model and effort you picked on these plans."
                      : "None of the models you picked is on these plans with the reasoning efforts you picked."}
              </p>
            ) : (
              <div className="flex flex-col gap-12">
                {sections.map(({ plan, rows }) => (
                  <section key={plan.name} data-testid="plan-section" aria-label={plan.name}>
                    <h2 className="mb-5 border-b border-line pb-2 text-[17px] font-semibold">
                      {plan.name}{" "}
                      <span className="font-normal text-fg-2">
                        · {plan.seller} · {formatFee(plan.feeUsd)}/mo
                      </span>
                    </h2>
                    <CostChart rows={rows} view={view} max={max} />
                  </section>
                ))}
              </div>
            )}
          </div>
          <footer className="flex flex-col gap-1 border-t border-line px-4 py-4 text-xs text-fg-3 md:px-7">
            <p>
              Data from{" "}
              <a href="https://mypriors.com/subsidies" className="text-fg-2 hover:text-fg">
                Priors
              </a>{" "}
              (snapshot {data.snapshotDate}): average turn sizes from T3 Code telemetry,
              FrontierCode 2.0 task costs from Artificial Analysis, and plan allowances from Real
              API Pricing.
              {data.resets.length > 0 && " Limit resets from "}
              {resetSources.map(({ type, value }) =>
                type === "element" ? (
                  <a key={value} href={`https://${value}`} className="text-fg-2 hover:text-fg">
                    {value}
                  </a>
                ) : (
                  value
                ),
              )}
              {data.resets.length > 0 && "."}
            </p>
            <p>
              A plan's cost per turn or task assumes you use the whole allowance, so the real figure
              is never lower.
            </p>
            <p className="mt-1">
              Made with ❤️ by{" "}
              <a
                href="https://zytact.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-medium text-fg-2 hover:text-fg"
              >
                Arnab
              </a>
            </p>
          </footer>
        </main>
      </div>
    </div>
  );
}
