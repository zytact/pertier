import { costsOnPlan, type Shown, type Unit } from "./cost.ts";
import type { EffortLevel, Model, PerTier, Plan } from "./data/types.ts";

type Count = { model: Model; effort: EffortLevel; turns: number; tasks: number };

export type Mismatch = { effort: EffortLevel; moreTurns: Count; moreTasks: Count };

type Filters = Omit<Shown, "unit">;

const bestPerMonth = (data: PerTier, plans: readonly Plan[], filters: Filters, unit: Unit) => {
  const best = new Map<string, { model: Model; effort: EffortLevel; perMonth: number }>();
  for (const plan of plans) {
    for (const { model, efforts } of costsOnPlan(data, plan, { ...filters, unit })) {
      for (const { effort, perMonth } of efforts) {
        const key = `${model.id}/${effort}`;
        if (perMonth > (best.get(key)?.perMonth ?? 0)) best.set(key, { model, effort, perMonth });
      }
    }
  }
  return best;
};

export const findMismatch = (
  data: PerTier,
  plans: readonly Plan[],
  filters: Filters,
): Mismatch | undefined => {
  const tasks = bestPerMonth(data, plans, filters, "task");
  const counts = [...bestPerMonth(data, plans, filters, "turn")].flatMap(
    ([key, { model, effort, perMonth }]): Count[] => {
      const task = tasks.get(key);
      return task ? [{ model, effort, turns: perMonth, tasks: task.perMonth }] : [];
    },
  );
  return counts
    .flatMap((moreTurns) =>
      counts
        .filter(
          (other) =>
            other.effort === moreTurns.effort &&
            moreTurns.turns > other.turns &&
            other.tasks > moreTurns.tasks,
        )
        .map((moreTasks) => ({
          mismatch: { effort: moreTurns.effort, moreTurns, moreTasks },
          gap: (moreTurns.turns / moreTasks.turns) * (moreTasks.tasks / moreTurns.tasks),
        })),
    )
    .toSorted((a, b) => b.gap - a.gap)[0]?.mismatch;
};
