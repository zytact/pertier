#!/usr/bin/env node
import { perTier } from "../../../../src/data/generated.ts";

const [planName, flag] = process.argv.slice(2);
const plan = perTier.plans.find((entry) => entry.name === planName);
if (!plan) {
  console.error(
    `No plan named "${planName}". Plans: ${perTier.plans.map((entry) => entry.name).join(", ")}`,
  );
  process.exit(2);
}

const resets = perTier.resets.find((entry) => entry.seller === plan.seller);
const boostFor = (modelId) =>
  flag === "--resets" && resets ? (resets.boostByModel[modelId] ?? resets.boost) : 1;

const asShown = (usd) => Number(usd < 1 ? usd.toPrecision(2) : usd.toFixed(2));

const taskColumns = (effort, share) => {
  if (effort.apiUsdPerTask === null) return { planUsdPerTask: "-", tasksPerMonth: "-" };
  const planUsdPerTask = effort.apiUsdPerTask * share;
  return {
    planUsdPerTask: asShown(planUsdPerTask),
    tasksPerMonth: Math.round(plan.feeUsd / planUsdPerTask),
  };
};

const rows = perTier.prices
  .filter((price) => price.plan === plan.name)
  .flatMap((price) => {
    const model = perTier.models.find((entry) => entry.id === price.modelId);
    return model.efforts.map((effort) => {
      const planUsdPerTurn =
        (price.kind === "perMtok"
          ? (effort.tokensPerTurn * price.usdPerMtok) / 1e6
          : effort.apiUsdPerTurn * price.apiShare) / boostFor(model.id);
      return {
        model: model.name,
        effort: effort.effort,
        planUsdPerTurn: asShown(planUsdPerTurn),
        turnsPerMonth: Math.round(plan.feeUsd / planUsdPerTurn),
        apiUsdPerTurn: asShown(effort.apiUsdPerTurn),
        ...taskColumns(effort, planUsdPerTurn / effort.apiUsdPerTurn),
      };
    });
  });

console.log(
  `${plan.name}, ${plan.seller}, $${plan.feeUsd}/mo, ${new Set(rows.map((row) => row.model)).size} models`,
);
console.table(rows);
