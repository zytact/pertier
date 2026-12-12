import { describe, expect, test } from "vite-plus/test";
import { parseComparisons, renameComparison, upsertComparison } from "./comparisons.ts";

const usual = { name: "Usual", plans: ["Claude Pro"], models: "all" } as const;
const cheap = { name: "Cheap", plans: "all", models: ["gpt-6.2-sol"] } as const;

describe("parseComparisons", () => {
  test("keeps valid entries and drops malformed or unnamed ones", () => {
    const raw = JSON.stringify([
      usual,
      { name: "Broken", plans: [1], models: "all" },
      { name: "  ", plans: "all", models: "all" },
      null,
    ]);
    expect(parseComparisons(raw)).toEqual([usual]);
  });

  test("keeps the last entry when trimmed names repeat ignoring case", () => {
    const later = { ...cheap, name: " usual " };
    expect(parseComparisons(JSON.stringify([usual, later]))).toEqual([{ ...cheap, name: "usual" }]);
  });

  test("returns nothing for missing, invalid or non-array JSON", () => {
    expect(parseComparisons(null)).toEqual([]);
    expect(parseComparisons("{oops")).toEqual([]);
    expect(parseComparisons(JSON.stringify(usual))).toEqual([]);
  });
});

describe("upsertComparison", () => {
  test("appends a new name", () => {
    expect(upsertComparison([usual], cheap)).toEqual([usual, cheap]);
  });

  test("replaces a name that matches ignoring case, keeping its position", () => {
    const updated = { name: "usual", plans: "all", models: ["claude-opus-5.5"] } as const;
    expect(upsertComparison([usual, cheap], updated)).toEqual([updated, cheap]);
  });
});

describe("renameComparison", () => {
  test("renames in place and keeps the selection", () => {
    expect(renameComparison([usual, cheap], "Usual", "Daily")).toEqual([
      { ...usual, name: "Daily" },
      cheap,
    ]);
  });

  test("allows changing the case of its own name", () => {
    expect(renameComparison([usual], "Usual", "USUAL")).toEqual([{ ...usual, name: "USUAL" }]);
  });

  test("refuses a blank name or one another comparison has", () => {
    expect(renameComparison([usual, cheap], "Usual", "  ")).toBeUndefined();
    expect(renameComparison([usual, cheap], "Usual", " cheap ")).toBeUndefined();
  });

  test("stores the trimmed name", () => {
    expect(renameComparison([usual], "Usual", " Daily ")).toEqual([{ ...usual, name: "Daily" }]);
  });
});
