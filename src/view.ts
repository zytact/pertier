import type { EffortCost, Unit } from "./cost.ts";
import { formatCount, formatMultiple, formatUsd } from "./format.ts";

type ViewCopy<Id extends string> = {
  id: Id;
  unit: Unit;
  label: string;
  description: string;
};

const costView = <const Id extends string>(copy: ViewCopy<Id>) => ({
  ...copy,
  measure: (effort: EffortCost) => effort.planUsd,
  value: (effort: EffortCost) => formatUsd(effort.planUsd),
  detail: (effort: EffortCost) =>
    `${formatUsd(effort.apiUsd)} at API · ${formatMultiple(effort.subsidy)}`,
});

const countView = <const Id extends string>(copy: ViewCopy<Id>) => ({
  ...copy,
  measure: (effort: EffortCost) => effort.perMonth,
  value: (effort: EffortCost) => formatCount(effort.perMonth),
  detail: (effort: EffortCost) => `${formatUsd(effort.planUsd)} a ${copy.unit}`,
});

const TASK_SOURCE =
  "A task is one FrontierCode 2.0 task as Artificial Analysis runs it: an agent makes a change in a real open-source repo, graded on whether a maintainer would merge it. Failed attempts cost the same, and only the models and efforts AA has run appear.";

export const TASKS_VIEW = countView({
  id: "tasks",
  unit: "task",
  label: "Tasks per month",
  description: `How many coding tasks a plan covers in a month before you hit the limit. ${TASK_SOURCE}`,
});

export const VIEWS = [
  costView({
    id: "cost",
    unit: "turn",
    label: "Cost per turn",
    description:
      "What one turn of real coding work uses up of a plan, next to what the same turn costs at API prices.",
  }),
  countView({
    id: "turns",
    unit: "turn",
    label: "Turns per month",
    description: "How many average turns a plan covers in a month before you hit the limit.",
  }),
  costView({
    id: "task",
    unit: "task",
    label: "Cost per task",
    description: `What one coding task uses up of a plan, next to what it costs at API prices. ${TASK_SOURCE}`,
  }),
  TASKS_VIEW,
] as const;

export type View = (typeof VIEWS)[number];
