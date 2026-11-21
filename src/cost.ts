import type { Confidence, Effort, EffortLevel, Model, PerTier, Plan, Price } from "./data/types.ts";

export type Unit = "turn" | "task";

export type EffortCost = {
  effort: EffortLevel;
  users: number;
  apiUsd: number;
  planUsd: number;
  perMonth: number;
  subsidy: number;
};

export type ModelCost = {
  model: Model;
  confidence: Confidence;
  efforts: EffortCost[];
};

const priceShare = (price: Price, effort: Effort) =>
  price.kind === "perMtok"
    ? (effort.tokensPerTurn * price.usdPerMtok) / 1_000_000 / effort.apiUsdPerTurn
    : price.apiShare;

const apiUsd = (effort: Effort, unit: Unit) =>
  unit === "turn" ? effort.apiUsdPerTurn : effort.apiUsdPerTask;

const cheapest = ({ efforts }: ModelCost) => Math.min(...efforts.map((effort) => effort.planUsd));

export type Shown = {
  unit: Unit;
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
      const efforts = model.efforts.flatMap((effort): EffortCost[] => {
        const api = apiUsd(effort, shown.unit);
        if (api === null || !shown.efforts.has(effort.effort)) return [];
        const share = priceShare(price, effort);
        const planUsd = api * share;
        return [
          {
            effort: effort.effort,
            users: effort.users,
            apiUsd: api,
            planUsd,
            perMonth: plan.feeUsd / planUsd,
            subsidy: 1 / share,
          },
        ];
      });
      return efforts.length > 0 ? [{ model, confidence: price.confidence, efforts }] : [];
    })
    .toSorted((a, b) => cheapest(a) - cheapest(b));
};
