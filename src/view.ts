import type { EffortCost } from "./cost.ts";
import { formatCount, formatMultiple, formatUsd } from "./format.ts";

export const VIEWS = [
  {
    id: "cost",
    label: "Cost per turn",
    description:
      "What one turn of real coding work uses up of this plan, next to what the same turn costs at API prices.",
    measure: (effort: EffortCost) => effort.planUsdPerTurn,
    value: (effort: EffortCost) => formatUsd(effort.planUsdPerTurn),
    detail: (effort: EffortCost) =>
      `${formatUsd(effort.apiUsdPerTurn)} at API · ${formatMultiple(effort.subsidy)}`,
  },
  {
    id: "turns",
    label: "Turns per month",
    description: "How many average turns this plan covers in a month before you hit the limit.",
    measure: (effort: EffortCost) => effort.turnsPerMonth,
    value: (effort: EffortCost) => formatCount(effort.turnsPerMonth),
    detail: (effort: EffortCost) => `${formatUsd(effort.planUsdPerTurn)} a turn`,
  },
] as const;

export type View = (typeof VIEWS)[number];
