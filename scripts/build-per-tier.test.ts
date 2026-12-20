import { expect, test } from "vite-plus/test";
import { buildPerTier, sellerOf } from "./build-per-tier.ts";
import type { Snapshot } from "./snapshot.ts";

const turn = (variantId: string, value: number, tokens: number) => ({
  benchmarkId: "t3-cost-per-turn",
  variantId,
  value,
  details: { users: 900, perTurn: { fresh: 0, cached: tokens, written: 0, output: 0 } },
});

const price = (variantId: string, details: object) => ({
  benchmarkId: "subscription-token-price",
  variantId,
  value: 0,
  details,
});

const snapshotWith = (observations: Snapshot["snapshot"]["observations"]): Snapshot => ({
  snapshot: {
    date: "2026-11-21",
    labs: [{ id: "lab", name: "Lab", color: "#2B2B2B" }],
    models: ["gpt", "fable", "flash", "unpriced"].map((id) => ({ id, name: id, labId: "lab" })),
    variants: ["gpt", "fable", "flash", "unpriced"].flatMap((modelId) => [
      { id: `${modelId}@high`, modelId, effort: "high" },
      { id: `${modelId}@low`, modelId, effort: "low" },
    ]),
    observations,
  },
});

const pro500 = { plan: "ChatGPT Pro 500", feeUsd: 500, usdPerMtok: 0.01, confidence: "low" };

test("joins plan prices from every place the snapshot keeps them", () => {
  const perTier = buildPerTier(
    snapshotWith([
      price("gpt@high", { plans: [pro500] }),
      price("flash@high", { free: true, plans: [], paid: { plans: [pro500] } }),
      price("fable@high", {
        plans: [],
        plan: "Claude Ultra",
        feeUsd: 200,
        ratio: 0.04,
        confidence: "medium",
      }),
      turn("gpt@high", 1.5, 10),
      turn("gpt@low", 0.5, 4),
      { benchmarkId: "aa-frontiercode-2-0", variantId: "gpt@high", value: 41, costUsd: 3 },
      { benchmarkId: "aa-frontiercode-2-0", variantId: "gpt@low", value: 20 },
      turn("flash@high", 0.1, 5),
      turn("fable@high", 3, 7),
      turn("unpriced@high", 9, 1),
    ]),
  );

  expect(perTier.plans.map((plan) => [plan.name, plan.seller])).toEqual([
    ["Claude Ultra", "Anthropic"],
    ["ChatGPT Pro 500", "OpenAI"],
  ]);
  expect(perTier.models.map((model) => model.id)).toEqual(["fable", "flash", "gpt"]);
  expect(
    perTier.models[2].efforts.map(({ effort, apiUsdPerTask }) => [effort, apiUsdPerTask]),
  ).toEqual([
    ["low", null],
    ["high", 3],
  ]);
  expect(perTier.prices).toContainEqual({
    plan: "ChatGPT Pro 500",
    modelId: "flash",
    confidence: "low",
    kind: "perMtok",
    usdPerMtok: 0.01,
  });
  expect(perTier.prices).toContainEqual({
    plan: "Claude Ultra",
    modelId: "fable",
    confidence: "medium",
    kind: "apiShare",
    apiShare: 0.04,
  });
});

test("scales a shared pool's token price and reads a single paid price", () => {
  const perTier = buildPerTier(
    snapshotWith([
      price("gpt@high", { poolRate: 3, plans: [pro500] }),
      price("flash@high", {
        free: true,
        feeUsd: 0,
        paid: {
          plan: "Google AI Pro (assumed same as Flash)",
          feeUsd: 19.99,
          value: 0.008,
          confidence: "medium",
        },
      }),
      turn("gpt@high", 1, 1),
      turn("flash@high", 1, 1),
    ]),
  );
  expect(perTier.prices).toEqual([
    {
      plan: "ChatGPT Pro 500",
      modelId: "gpt",
      confidence: "low",
      kind: "perMtok",
      usdPerMtok: 0.03,
    },
    {
      plan: "Google AI Pro",
      modelId: "flash",
      confidence: "medium",
      kind: "perMtok",
      usdPerMtok: 0.008,
    },
  ]);
});

test("rejects a turn that used no tokens", () => {
  const snapshot = snapshotWith([price("gpt@high", { plans: [pro500] }), turn("gpt@high", 1, 0)]);
  expect(() => buildPerTier(snapshot)).toThrow(/used tokens/);
});

test("keeps the cheapest price when one observation lists a plan more than once", () => {
  const perTier = buildPerTier(
    snapshotWith([
      price("gpt@high", {
        plans: [{ ...pro500, usdPerMtok: 0.3 }, pro500, { ...pro500, usdPerMtok: 0.2 }],
      }),
      turn("gpt@high", 1, 1),
    ]),
  );
  expect(perTier.prices).toEqual([
    {
      plan: "ChatGPT Pro 500",
      modelId: "gpt",
      confidence: "low",
      kind: "perMtok",
      usdPerMtok: 0.01,
    },
  ]);
});

test("rejects a model priced twice on one plan", () => {
  const snapshot = snapshotWith([
    price("gpt@high", { plans: [pro500] }),
    price("gpt@low", { plans: [pro500] }),
    turn("gpt@high", 1, 1),
  ]);
  expect(() => buildPerTier(snapshot)).toThrow("Priced twice: ChatGPT Pro 500 / gpt");
});

test("rejects an effort level the page does not know", () => {
  const snapshot = snapshotWith([price("gpt@high", { plans: [pro500] }), turn("gpt@high", 1, 1)]);
  snapshot.snapshot.variants[0].effort = "turbo";
  expect(() => buildPerTier(snapshot)).toThrow(/turbo/);
});

test("rejects limit resets that match no plan's seller", () => {
  const snapshot = snapshotWith([price("gpt@high", { plans: [pro500] }), turn("gpt@high", 1, 1)]);
  snapshot.snapshot.planResets = [
    { labId: "lab", source: "Tracker", url: "https://example.com/resets", events: [] },
  ];
  expect(() => buildPerTier(snapshot)).toThrow("Limit resets for a seller with no plan: Lab");
});

test("sellerOf maps plan names to who sells them", () => {
  expect(sellerOf("阿里云百炼 Token Plan Pro (¥312)")).toBe("Alibaba");
  expect(sellerOf("Ollama Max")).toBe("Ollama");
});
