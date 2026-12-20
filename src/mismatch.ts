import { costsOnPlan, type Shown, type Unit } from "./cost.ts";
import type { EffortLevel, Model, PerTier, Plan } from "./data/types.ts";

const CLEAR_LEAD = 1.2;

type Filters = Omit<Shown, "unit">;

type ModelPerMonth = { model: Model; turns: number; tasks: number };

const bestPerMonth = (data: PerTier, plans: readonly Plan[], filters: Filters, unit: Unit) => {
  const best = new Map<EffortLevel, Map<Model, number>>();
  for (const plan of plans) {
    for (const { model, efforts } of costsOnPlan(data, plan, { ...filters, unit })) {
      for (const { effort, perMonth } of efforts) {
        const byModel = best.get(effort) ?? new Map<Model, number>();
        byModel.set(model, Math.max(byModel.get(model) ?? perMonth, perMonth));
        best.set(effort, byModel);
      }
    }
  }
  return best;
};

export const findMismatch = (data: PerTier, plans: readonly Plan[], filters: Filters) => {
  const turns = bestPerMonth(data, plans, filters, "turn");
  const tasks = bestPerMonth(data, plans, filters, "task");
  return [...tasks]
    .flatMap(([effort, tasksByModel]) => {
      const models = [...tasksByModel].flatMap(([model, taskCount]): ModelPerMonth[] => {
        const turnCount = turns.get(effort)?.get(model);
        return turnCount === undefined ? [] : [{ model, turns: turnCount, tasks: taskCount }];
      });
      return models.flatMap((moreTurns) =>
        models.map((moreTasks) => ({
          effort,
          moreTurns,
          moreTasks,
          lead: Math.min(moreTurns.turns / moreTasks.turns, moreTasks.tasks / moreTurns.tasks),
        })),
      );
    })
    .filter(({ lead }) => lead >= CLEAR_LEAD)
    .toSorted((a, b) => b.lead - a.lead)[0];
};
