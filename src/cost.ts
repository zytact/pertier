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

export const costsOnPlan = (
  data: PerTier,
  plan: Plan,
  shownEfforts: ReadonlySet<EffortLevel>,
): ModelCost[] => {
  const models = new Map(data.models.map((model) => [model.id, model]));
  return data.prices
    .filter((price) => price.plan === plan.name)
    .flatMap((price) => {
      const model = models.get(price.modelId);
      if (!model) return [];
      const efforts = model.efforts
        .filter((effort) => shownEfforts.has(effort.effort))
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

export const defaultPlan = (data: PerTier): Plan => {
  const modelCount = (plan: Plan) => data.prices.filter((price) => price.plan === plan.name).length;
  return data.plans.toSorted((a, b) => modelCount(b) - modelCount(a) || b.feeUsd - a.feeUsd)[0];
};
