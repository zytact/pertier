import type { Confidence, Effort, EffortLevel, Model, PerTier, Plan, Price } from "./data/types.ts";

export type EffortCost = Effort & {
  planUsdPerTurn: number;
  turnsPerMonth: number;
  subsidy: number;
};

export type ModelCost = {
  model: Model;
  confidence: Confidence;
  efforts: EffortCost[];
};

const planUsdPerTurn = (price: Price, effort: Effort) =>
  price.kind === "perMtok"
    ? (effort.tokensPerTurn * price.usdPerMtok) / 1_000_000
    : effort.apiUsdPerTurn * price.apiShare;

const cheapest = ({ efforts }: ModelCost) =>
  Math.min(...efforts.map((effort) => effort.planUsdPerTurn));

export type Shown = {
  efforts: ReadonlySet<EffortLevel>;
  models: ReadonlySet<string>;
};

export const costsOnPlan = (data: PerTier, plan: Plan, shown: Shown): ModelCost[] => {
  const models = new Map(data.models.map((model) => [model.id, model]));
  return data.prices
    .filter((price) => price.plan === plan.name && shown.models.has(price.modelId))
    .flatMap((price) => {
      const model = models.get(price.modelId);
      if (!model) return [];
      const efforts = model.efforts
        .filter((effort) => shown.efforts.has(effort.effort))
        .map((effort) => {
          const costPerTurn = planUsdPerTurn(price, effort);
          return {
            ...effort,
            planUsdPerTurn: costPerTurn,
            turnsPerMonth: plan.feeUsd / costPerTurn,
            subsidy: effort.apiUsdPerTurn / costPerTurn,
          };
        });
      return efforts.length > 0 ? [{ model, confidence: price.confidence, efforts }] : [];
    })
    .toSorted((a, b) => cheapest(a) - cheapest(b));
};
