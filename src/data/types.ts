export const EFFORTS = [
  "none",
  "minimal",
  "low",
  "medium",
  "high",
  "xhigh",
  "max",
  "persistent",
  "default",
] as const;

export type EffortLevel = (typeof EFFORTS)[number];

export const CONFIDENCES = ["high", "medium", "low", "preliminary", "assumed"] as const;

export type Confidence = (typeof CONFIDENCES)[number];

export type Effort = {
  effort: EffortLevel;
  apiUsdPerTurn: number;
  apiUsdPerTask: number | null;
  tokensPerTurn: number;
  users: number;
};

export type Model = {
  id: string;
  name: string;
  lab: string;
  color: string;
  efforts: Effort[];
};

export type Plan = {
  name: string;
  seller: string;
  feeUsd: number;
};

export type Price = {
  plan: string;
  modelId: string;
  confidence: Confidence;
} & ({ kind: "perMtok"; usdPerMtok: number } | { kind: "apiShare"; apiShare: number });

export type LimitResets = {
  seller: string;
  source: string;
  sourceUrl: string;
  count: number;
  boost: number;
  boostByModel: Record<string, number>;
};

export type PerTier = {
  snapshotDate: string;
  plans: Plan[];
  models: Model[];
  prices: Price[];
  resets: LimitResets[];
};
