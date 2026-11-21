import { describe, expect, test } from "vite-plus/test";
import { costsOnPlan, defaultPlan } from "./cost.ts";
import { EFFORTS, type PerTier } from "./data/types.ts";

const all = new Set(EFFORTS);

const data: PerTier = {
  snapshotDate: "2026-11-21",
  plans: [
    { name: "Small", seller: "Lab", feeUsd: 20 },
    { name: "Big", seller: "Lab", feeUsd: 200 },
  ],
  models: [
    {
      id: "pricey",
      name: "Pricey",
      lab: "Lab",
      color: "#000000",
      efforts: [{ effort: "high", apiUsdPerTurn: 2, tokensPerTurn: 1_000_000, users: 500 }],
    },
    {
      id: "cheap",
      name: "Cheap",
      lab: "Lab",
      color: "#000000",
      efforts: [
        { effort: "low", apiUsdPerTurn: 0.01, tokensPerTurn: 10_000, users: 500 },
        { effort: "high", apiUsdPerTurn: 1, tokensPerTurn: 200_000, users: 500 },
      ],
    },
  ],
  prices: [
    { plan: "Big", modelId: "pricey", confidence: "high", kind: "perMtok", usdPerMtok: 0.004 },
    { plan: "Big", modelId: "cheap", confidence: "low", kind: "perMtok", usdPerMtok: 0.05 },
    { plan: "Small", modelId: "cheap", confidence: "medium", kind: "apiShare", apiShare: 0.1 },
  ],
};

describe("costsOnPlan", () => {
  test("prices a turn at the plan's token price and derives turns and subsidy", () => {
    const cheap = costsOnPlan(data, data.plans[1], all).find((row) => row.model.id === "cheap");
    expect(cheap?.confidence).toBe("low");
    expect(cheap?.efforts[1]).toMatchObject({ effort: "high", planUsdPerTurn: 0.01 });
    expect(cheap?.efforts[1].turnsPerMonth).toBeCloseTo(20_000);
    expect(cheap?.efforts[1].subsidy).toBeCloseTo(100);
  });

  test("prices a turn as a share of its API cost when the plan is sold that way", () => {
    const [cheap] = costsOnPlan(data, data.plans[0], all);
    expect(cheap.efforts[1].planUsdPerTurn).toBeCloseTo(0.1);
    expect(cheap.efforts[1].subsidy).toBeCloseTo(10);
  });

  test("sorts by the cheapest effort that is shown", () => {
    expect(costsOnPlan(data, data.plans[1], all).map((row) => row.model.id)).toEqual([
      "cheap",
      "pricey",
    ]);
    expect(costsOnPlan(data, data.plans[1], new Set(["high"])).map((row) => row.model.id)).toEqual([
      "pricey",
      "cheap",
    ]);
  });

  test("drops models with no shown effort", () => {
    expect(costsOnPlan(data, data.plans[1], new Set(["low"])).map((row) => row.model.id)).toEqual([
      "cheap",
    ]);
  });
});

test("defaultPlan picks the plan that sells the most models", () => {
  expect(defaultPlan(data).name).toBe("Big");
});
