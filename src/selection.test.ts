import { describe, expect, test } from "vite-plus/test";
import { matchesSelection, resolveSelection } from "./selection.ts";

const all = ["a", "b", "c"];

describe("resolveSelection", () => {
  test("expands all to every known key", () => {
    expect(resolveSelection("all", all)).toEqual(new Set(all));
  });

  test("drops keys that are no longer known", () => {
    expect(resolveSelection(["a", "gone"], all)).toEqual(new Set(["a"]));
  });
});

describe("matchesSelection", () => {
  test("matches the same keys in any order, ignoring unknown keys", () => {
    expect(matchesSelection(["b", "gone", "a"], new Set(["a", "b"]), all)).toBe(true);
  });

  test("matches all only when every key is selected", () => {
    expect(matchesSelection("all", new Set(all), all)).toBe(true);
    expect(matchesSelection("all", new Set(["a", "b"]), all)).toBe(false);
  });

  test("rejects a subset", () => {
    expect(matchesSelection(["a"], new Set(["a", "b"]), all)).toBe(false);
  });

  test("never matches when every saved key is gone", () => {
    expect(matchesSelection(["gone"], new Set(), all)).toBe(false);
  });
});
