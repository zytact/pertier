import type { EffortCost, Unit } from "./cost.ts";
import { formatCount, formatMultiple, formatUsd } from "./format.ts";

const costView = (id: string, unit: Unit, label: string, description: string) => ({
  id,
  unit,
  label,
  description,
  measure: (effort: EffortCost) => effort.planUsd,
  value: (effort: EffortCost) => formatUsd(effort.planUsd),
  detail: (effort: EffortCost) =>
    `${formatUsd(effort.apiUsd)} at API · ${formatMultiple(effort.subsidy)}`,
});

const countView = (id: string, unit: Unit, label: string, description: string) => ({
  id,
  unit,
  label,
  description,
  measure: (effort: EffortCost) => effort.perMonth,
  value: (effort: EffortCost) => formatCount(effort.perMonth),
  detail: (effort: EffortCost) => `${formatUsd(effort.planUsd)} a ${unit}`,
});

const TASK_SOURCE =
  "A task is one FrontierCode 2.0 task as Artificial Analysis runs it: an agent makes a change in a real open-source repo, graded on whether a maintainer would merge it. Failed attempts cost the same, and only models AA has run appear.";

export const VIEWS = [
  costView(
    "cost",
    "turn",
    "Cost per turn",
    "What one turn of real coding work uses up of a plan, next to what the same turn costs at API prices.",
  ),
  countView(
    "turns",
    "turn",
    "Turns per month",
    "How many average turns a plan covers in a month before you hit the limit.",
  ),
  costView(
    "task",
    "task",
    "Cost per task",
    `What one coding task uses up of a plan, next to what it costs at API prices. ${TASK_SOURCE}`,
  ),
  countView(
    "tasks",
    "task",
    "Tasks per month",
    `How many coding tasks a plan covers in a month before you hit the limit. ${TASK_SOURCE}`,
  ),
];

export type View = (typeof VIEWS)[number];
