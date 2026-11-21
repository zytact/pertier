import { type } from "arktype";
import { CONFIDENCES, EFFORTS } from "../src/data/types.ts";

export const Snapshot = type({
  snapshot: {
    date: "string",
    labs: type({ id: "string", name: "string", color: /^#[0-9a-fA-F]{6}$/ }).array(),
    models: type({ id: "string", name: "string", labId: "string" }).array(),
    variants: type({ id: "string", modelId: "string", effort: "string" }).array(),
    observations: type({
      benchmarkId: "string",
      "variantId?": "string",
      value: "number | null",
      "details?": "object",
    }).array(),
  },
});

export type Snapshot = typeof Snapshot.infer;

const Confidence = type.enumerated(...CONFIDENCES);

const PlanList = type({
  "plans?": type({
    plan: "string",
    feeUsd: "number > 0",
    usdPerMtok: "number > 0",
    confidence: Confidence,
  }).array(),
  "poolRate?": "number > 0",
  "plan?": "string",
  "feeUsd?": "number >= 0",
  "value?": "number >= 0",
  "confidence?": Confidence,
});

export type PlanList = typeof PlanList.infer;

export const PriceDetails = PlanList.and({
  "paid?": PlanList,
  "free?": "boolean",
  "ratio?": "number >= 0",
});

export const EffortLevel = type.enumerated(...EFFORTS);

export const TurnDetails = type({
  users: "number",
  perTurn: {
    fresh: "number >= 0",
    cached: "number >= 0",
    written: "number >= 0",
    output: "number >= 0",
  },
});
