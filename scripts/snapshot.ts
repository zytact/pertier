import { type } from "arktype";
import { CONFIDENCES, EFFORTS } from "../src/data/types.ts";

export const ResetKind = type("'reset' | 'banked' | 'both'");

const ResetEvent = type({
  at: "string.date.iso.parse",
  kind: ResetKind,
  "scope?": "string",
  "refills?": "'fable'",
});

export type ResetEvent = typeof ResetEvent.infer;

const PlanResets = type({
  labId: "string",
  source: "string",
  url: "string.url",
  events: ResetEvent.array(),
});

export type PlanResets = typeof PlanResets.infer;

export const Snapshot = type({
  snapshot: {
    date: "string",
    "generatedAt?": "string.date.iso.parse",
    labs: type({ id: "string", name: "string", color: /^#[0-9a-fA-F]{6}$/ }).array(),
    models: type({ id: "string", name: "string", labId: "string" }).array(),
    variants: type({ id: "string", modelId: "string", effort: "string" }).array(),
    observations: type({
      benchmarkId: "string",
      "variantId?": "string",
      value: "number | null",
      "costUsd?": "number",
      "details?": "object",
    }).array(),
    "planResets?": PlanResets.array(),
  },
});

export type Snapshot = typeof Snapshot.infer;

const Confidence = type.enumerated(...CONFIDENCES);

const PlanPrices = type({
  "plans?": type({
    plan: "string",
    feeUsd: "number > 0",
    usdPerMtok: "number > 0",
    confidence: Confidence,
  }).array(),
  "poolRate?": "number > 0",
});

export type PlanPrices = typeof PlanPrices.infer;

const PaidPrice = PlanPrices.and({
  "plan?": "string",
  "feeUsd?": "number > 0",
  "value?": "number > 0",
  "confidence?": Confidence,
});

export type PaidPrice = typeof PaidPrice.infer;

export const PriceDetails = PlanPrices.and({
  "paid?": PaidPrice,
  "free?": "boolean",
  "plan?": "string",
  "feeUsd?": "number >= 0",
  "ratio?": "number >= 0",
  "confidence?": Confidence,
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
}).narrow(
  ({ perTurn }, ctx) =>
    perTurn.fresh + perTurn.cached + perTurn.written + perTurn.output > 0 ||
    ctx.mustBe("a turn that used tokens"),
);
