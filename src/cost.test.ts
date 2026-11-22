import { describe, expect, test } from "vite-plus/test";
import { costsOnPlan } from "./cost.ts";
import { EFFORTS, type PerTier } from "./data/types.ts";

const all = {
  unit: "turn" as const,
  efforts: new Set(EFFORTS),
  models: new Set(["cheap", "pricey"]),
  countResets: false,
};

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
      efforts: [
        {
          effort: "high",
          apiUsdPerTurn: 2,
          apiUsdPerTask: null,
          tokensPerTurn: 1_000_000,
          users: 500,
        },
      ],
    },
    {
      id: "cheap",
      name: "Cheap",
      lab: "Lab",
      color: "#000000",
      efforts: [
        {
          effort: "low",
          apiUsdPerTurn: 0.01,
          apiUsdPerTask: null,
          tokensPerTurn: 10_000,
          users: 500,
        },
        { effort: "high", apiUsdPerTurn: 1, apiUsdPerTask: 5, tokensPerTurn: 200_000, users: 500 },
      ],
    },
  ],
  prices: [
    { plan: "Big", modelId: "pricey", confidence: "high", kind: "perMtok", usdPerMtok: 0.004 },
    { plan: "Big", modelId: "cheap", confidence: "low", kind: "perMtok", usdPerMtok: 0.05 },
    { plan: "Small", modelId: "cheap", confidence: "medium", kind: "apiShare", apiShare: 0.1 },
  ],
  resets: [
    {
      seller: "Lab",
      source: "Tracker",
      sourceUrl: "https://example.com/resets",
      count: 3,
      boost: 2,
      boostByModel: { pricey: 4 },
    },
  ],
};

describe("costsOnPlan", () => {
  test("prices a turn at the plan's token price and derives turns and subsidy", () => {
    const cheap = costsOnPlan(data, data.plans[1], all).find((row) => row.model.id === "cheap");
    expect(cheap?.confidence).toBe("low");
    expect(cheap?.efforts[1]).toMatchObject({ effort: "high", planUsd: 0.01 });
    expect(cheap?.efforts[1].perMonth).toBeCloseTo(20_000);
    expect(cheap?.efforts[1].subsidy).toBeCloseTo(100);
  });

  test("prices a turn as a share of its API cost when the plan is sold that way", () => {
    const [cheap] = costsOnPlan(data, data.plans[0], all);
    expect(cheap.efforts[1].planUsd).toBeCloseTo(0.1);
    expect(cheap.efforts[1].subsidy).toBeCloseTo(10);
  });

  test("stretches the allowance by the seller's reset boost when resets count", () => {
    const rows = costsOnPlan(data, data.plans[1], { ...all, countResets: true });
    const cheap = rows.find((row) => row.model.id === "cheap");
    const pricey = rows.find((row) => row.model.id === "pricey");
    expect(cheap?.efforts[1].planUsd).toBeCloseTo(0.005);
    expect(cheap?.efforts[1].subsidy).toBeCloseTo(200);
    expect(pricey?.efforts[0].perMonth).toBeCloseTo(200_000);
  });

  test("prices a task with the same share of API cost as a turn", () => {
    const rows = costsOnPlan(data, data.plans[1], { ...all, unit: "task" });
    expect(rows.map((row) => row.model.id)).toEqual(["cheap"]);
    expect(rows[0].efforts).toHaveLength(1);
    expect(rows[0].efforts[0].planUsd).toBeCloseTo(0.05);
    expect(rows[0].efforts[0].perMonth).toBeCloseTo(4_000);
    expect(rows[0].efforts[0].subsidy).toBeCloseTo(100);
  });

  test("sorts by the cheapest effort that is shown", () => {
    expect(costsOnPlan(data, data.plans[1], all).map((row) => row.model.id)).toEqual([
      "cheap",
      "pricey",
    ]);
    expect(
      costsOnPlan(data, data.plans[1], { ...all, efforts: new Set(["high"] as const) }).map(
        (row) => row.model.id,
      ),
    ).toEqual(["pricey", "cheap"]);
  });

  test("shows only the picked models", () => {
    const shown = { ...all, models: new Set(["pricey"]) };
    expect(costsOnPlan(data, data.plans[1], shown).map((row) => row.model.id)).toEqual(["pricey"]);
  });

  test("drops models with no shown effort", () => {
    expect(
      costsOnPlan(data, data.plans[1], { ...all, efforts: new Set(["low"] as const) }).map(
        (row) => row.model.id,
      ),
    ).toEqual(["cheap"]);
  });
});
