import { EFFORTS, type Effort, type PerTier, type Plan, type Price } from "../src/data/types.ts";
import {
  EffortLevel,
  PriceDetails,
  TurnDetails,
  type PaidPrice,
  type PlanPrices,
  type Snapshot,
} from "./snapshot.ts";
import { limitResets } from "./limit-resets.ts";

const SUBSCRIPTION_PRICE = "subscription-token-price";
const COST_PER_TURN = "t3-cost-per-turn";
const FRONTIERCODE_TASK = "aa-frontiercode-2-0";

const SELLERS: [RegExp, string][] = [
  [/^ChatGPT/, "OpenAI"],
  [/^Claude/, "Anthropic"],
  [/^Google AI/, "Google"],
  [/^SuperGrok/, "xAI"],
  [/^Droid/, "Factory"],
  [/^Kimi/, "Moonshot"],
  [/^GLM/, "Z.ai"],
  [/^MiMo/, "Xiaomi"],
  [/^(阿里云|Alibaba|Qwen)/, "Alibaba"],
  [/^Command Code/, "Command Code"],
];

export const sellerOf = (plan: string) =>
  SELLERS.find(([pattern]) => pattern.test(plan))?.[1] ?? plan.split(" ")[0];

const variantKey = ({ modelId, effort }: { modelId: string; effort: string }) =>
  `${modelId}@${effort}`;

type Listing = { plan: Plan; price: Price };

const listing = (feeUsd: number, price: Price): Listing => ({
  plan: { name: price.plan, seller: sellerOf(price.plan), feeUsd },
  price,
});

const planName = (label: string) => label.replace(/ \(assumed same as [^)]*\)$/, "");

const cheapestPerPlan = (plans: NonNullable<PlanPrices["plans"]>) =>
  [...Map.groupBy(plans, (entry) => entry.plan).values()].map((group) =>
    group.reduce((a, b) => (b.usdPerMtok < a.usdPerMtok ? b : a)),
  );

const listingsFromPlans = (modelId: string, { plans = [], poolRate = 1 }: PlanPrices) =>
  cheapestPerPlan(plans).map((entry) =>
    listing(entry.feeUsd, {
      plan: entry.plan,
      modelId,
      confidence: entry.confidence,
      kind: "perMtok",
      usdPerMtok: entry.usdPerMtok * poolRate,
    }),
  );

const paidListings = (modelId: string, paid: PaidPrice): Listing[] => {
  const listed = listingsFromPlans(modelId, paid);
  const { plan, feeUsd, value, confidence } = paid;
  if (listed.length > 0 || !plan || !feeUsd || !value || !confidence) return listed;
  return [
    listing(feeUsd, {
      plan: planName(plan),
      modelId,
      confidence,
      kind: "perMtok",
      usdPerMtok: value,
    }),
  ];
};

const listingsFor = (modelId: string, details: object): Listing[] => {
  const { free, paid, ratio, plan, feeUsd, confidence, ...prices } = PriceDetails.assert(details);
  if (free) return paid ? paidListings(modelId, paid) : [];
  const listed = listingsFromPlans(modelId, prices);
  if (listed.length > 0 || !plan || !feeUsd || !confidence || !ratio) return listed;
  return [listing(feeUsd, { plan, modelId, confidence, kind: "apiShare", apiShare: ratio })];
};

export const buildPerTier = ({ snapshot }: Snapshot): PerTier => {
  const variants = new Map(snapshot.variants.map((variant) => [variant.id, variant]));
  const labs = new Map(snapshot.labs.map((lab) => [lab.id, lab]));

  const observations = (benchmarkId: string) =>
    snapshot.observations.flatMap((observation) => {
      const variant = observation.variantId ? variants.get(observation.variantId) : undefined;
      return observation.benchmarkId === benchmarkId && variant && observation.value !== null
        ? [{ ...observation, value: observation.value, variant }]
        : [];
    });

  const costPerTask = new Map(
    observations(FRONTIERCODE_TASK).flatMap(({ variant, costUsd }) =>
      costUsd === undefined ? [] : [[variantKey(variant), costUsd]],
    ),
  );

  const effortsByModel = new Map<string, Effort[]>();
  for (const observation of observations(COST_PER_TURN)) {
    const { users, perTurn } = TurnDetails.assert(observation.details);
    const efforts = effortsByModel.get(observation.variant.modelId) ?? [];
    efforts.push({
      effort: EffortLevel.assert(observation.variant.effort),
      apiUsdPerTurn: observation.value,
      apiUsdPerTask: costPerTask.get(variantKey(observation.variant)) ?? null,
      tokensPerTurn: perTurn.fresh + perTurn.cached + perTurn.written + perTurn.output,
      users,
    });
    effortsByModel.set(observation.variant.modelId, efforts);
  }

  const listings = observations(SUBSCRIPTION_PRICE)
    .filter((observation) => effortsByModel.has(observation.variant.modelId))
    .flatMap((observation) => listingsFor(observation.variant.modelId, observation.details ?? {}));
  if (listings.length === 0) throw new Error("The snapshot priced no model on any plan");
  const duplicates = [
    ...Map.groupBy(listings, ({ price }) => `${price.plan} / ${price.modelId}`),
  ].flatMap(([key, group]) => (group.length > 1 ? [key] : []));
  if (duplicates.length > 0) throw new Error(`Priced twice: ${duplicates.join(", ")}`);

  const pricedModelIds = new Set(listings.map(({ price }) => price.modelId));
  const sellers = new Set(listings.map(({ plan }) => plan.seller));
  const resets = limitResets(snapshot);
  const unmatched = resets.filter((entry) => !sellers.has(entry.seller));
  if (unmatched.length > 0)
    throw new Error(
      `Limit resets for a seller with no plan: ${unmatched.map((entry) => entry.seller).join(", ")}`,
    );

  return {
    snapshotDate: snapshot.date,
    plans: [...new Map(listings.map(({ plan }) => [plan.name, plan])).values()].toSorted(
      (a, b) => a.seller.localeCompare(b.seller) || a.feeUsd - b.feeUsd,
    ),
    models: snapshot.models
      .filter((model) => pricedModelIds.has(model.id))
      .map((model) => {
        const lab = labs.get(model.labId);
        return {
          id: model.id,
          name: model.name,
          lab: lab?.name ?? model.labId,
          color: lab?.color ?? "#A3A39B",
          efforts: (effortsByModel.get(model.id) ?? []).toSorted(
            (a, b) => EFFORTS.indexOf(a.effort) - EFFORTS.indexOf(b.effort),
          ),
        };
      })
      .toSorted((a, b) => a.name.localeCompare(b.name)),
    prices: listings
      .map(({ price }) => price)
      .toSorted((a, b) => a.plan.localeCompare(b.plan) || a.modelId.localeCompare(b.modelId)),
    resets,
  };
};
