import { describe, expect, test } from "vite-plus/test";
import type { EffortLevel, PerTier } from "./data/types.ts";
import { findMismatch } from "./mismatch.ts";

const data: PerTier = {
  snapshotDate: "2026-12-20",
  plans: [
    { name: "Small", seller: "Lab", feeUsd: 20 },
    { name: "Big", seller: "Lab", feeUsd: 200 },
  ],
  models: [
    {
      id: "wordy",
      name: "Wordy",
      lab: "Lab",
      color: "#000000",
      efforts: [
        { effort: "low", apiUsdPerTurn: 0.5, apiUsdPerTask: 4, tokensPerTurn: 1, users: 1 },
        { effort: "medium", apiUsdPerTurn: 0.1, apiUsdPerTask: null, tokensPerTurn: 1, users: 1 },
        { effort: "high", apiUsdPerTurn: 2, apiUsdPerTask: 4, tokensPerTurn: 1, users: 1 },
        { effort: "xhigh", apiUsdPerTurn: 0.95, apiUsdPerTask: 4, tokensPerTurn: 1, users: 1 },
      ],
    },
    {
      id: "skimpy",
      name: "Skimpy",
      lab: "Lab",
      color: "#000000",
      efforts: [
        { effort: "low", apiUsdPerTurn: 0.2, apiUsdPerTask: 5, tokensPerTurn: 1, users: 1 },
      ],
    },
    {
      id: "terse",
      name: "Terse",
      lab: "Lab",
      color: "#000000",
      efforts: [
        { effort: "low", apiUsdPerTurn: 1, apiUsdPerTask: 1, tokensPerTurn: 1, users: 1 },
        { effort: "medium", apiUsdPerTurn: 1, apiUsdPerTask: 1, tokensPerTurn: 1, users: 1 },
        { effort: "high", apiUsdPerTurn: 1, apiUsdPerTask: 1, tokensPerTurn: 1, users: 1 },
        { effort: "xhigh", apiUsdPerTurn: 1, apiUsdPerTask: 1, tokensPerTurn: 1, users: 1 },
      ],
    },
  ],
  prices: [
    { plan: "Small", modelId: "wordy", confidence: "high", kind: "apiShare", apiShare: 0.1 },
    { plan: "Small", modelId: "terse", confidence: "high", kind: "apiShare", apiShare: 0.1 },
    { plan: "Small", modelId: "skimpy", confidence: "high", kind: "apiShare", apiShare: 0.1 },
    { plan: "Big", modelId: "terse", confidence: "high", kind: "apiShare", apiShare: 0.05 },
  ],
  resets: [],
};

const [small] = data.plans;

const filters = (efforts: EffortLevel[], models = ["wordy", "terse"]) => ({
  efforts: new Set(efforts),
  models: new Set(models),
  countResets: false,
});

describe("findMismatch", () => {
  test("names the model with more turns and the one with more tasks at the same effort", () => {
    const mismatch = findMismatch(data, [small], filters(["low", "high"]));
    expect(mismatch?.effort).toBe("low");
    expect(mismatch?.moreTurns).toMatchObject({ turns: 400, tasks: 50 });
    expect(mismatch?.moreTurns.model.id).toBe("wordy");
    expect(mismatch?.moreTasks).toMatchObject({ turns: 200, tasks: 200 });
    expect(mismatch?.moreTasks.model.id).toBe("terse");
  });

  test("stays quiet when turns and tasks rank the models the same way", () => {
    expect(findMismatch(data, [small], filters(["high"]))).toBeUndefined();
  });

  test("stays quiet when one model leads turns by only a hair", () => {
    expect(findMismatch(data, [small], filters(["xhigh"]))).toBeUndefined();
  });

  test("picks the pair that disagrees most", () => {
    const mismatch = findMismatch(data, [small], filters(["low"], ["wordy", "terse", "skimpy"]));
    expect(mismatch?.moreTurns.model.id).toBe("skimpy");
    expect(mismatch?.moreTasks.model.id).toBe("terse");
  });

  test("ignores efforts without a task cost", () => {
    expect(findMismatch(data, [small], filters(["medium"]))).toBeUndefined();
  });

  test("compares each model on its best picked plan", () => {
    expect(findMismatch(data, data.plans, filters(["low"]))).toBeUndefined();
  });
});
