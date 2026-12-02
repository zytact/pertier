import { expect, test } from "vite-plus/test";
import {
  ANTIGRAVITY_RESETS_URL,
  parseAntigravityResets,
  withGoogleResets,
} from "./antigravity-resets.ts";
import type { PlanResets, Snapshot } from "./snapshot.ts";

const seedHtml = (payload: unknown) => {
  const encoded = JSON.stringify(payload)
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
  return `<div class="tool-root" data-seed="${encoded}"></div>`;
};

const baseSnapshot = (planResets?: PlanResets[]): Snapshot => ({
  snapshot: {
    date: "2026-12-02",
    labs: [],
    models: [],
    variants: [],
    observations: [],
    ...(planResets === undefined ? {} : { planResets }),
  },
});

test("parses reset events from data-seed and drops non-reset signals", () => {
  const html = seedHtml({
    events: [
      { at: "2026-12-01T06:19:52Z", kind: "reset", scope: "gemini", text: "A & B" },
      { at: "2026-11-20T18:38:40Z", kind: "signal", scope: "gemini" },
      { at: "2026-11-17T23:38:48Z", kind: "reset", scope: "all" },
    ],
  });

  expect(parseAntigravityResets(html)).toEqual({
    labId: "google",
    source: "antigravityreset.net",
    url: ANTIGRAVITY_RESETS_URL,
    events: [
      { at: new Date("2026-12-01T06:19:52Z"), kind: "reset", scope: "gemini" },
      { at: new Date("2026-11-17T23:38:48Z"), kind: "reset", scope: "all" },
    ],
  });
});

test("rejects pages missing data-seed or containing no reset events", () => {
  expect(() => parseAntigravityResets("<html></html>")).toThrow("missing data-seed");
  expect(() =>
    parseAntigravityResets(seedHtml({ events: [{ at: "2026-11-20T18:38:40Z", kind: "signal" }] })),
  ).toThrow("no reset events");
});

test("replaces a sparser Google entry in place and preserves Priors when Priors has enough", () => {
  const anthropic: PlanResets = {
    labId: "anthropic",
    source: "claude-resets.com",
    url: "https://claude-resets.com/data/resets.json",
    events: [],
  };
  const sparseGoogle: PlanResets = {
    labId: "google",
    source: "Antigravity's announcements on X",
    url: "https://x.com/_mohansolo/status/2125851902009311306",
    events: [{ at: new Date("2026-11-26T07:17:00Z"), kind: "reset", scope: "all" }],
  };
  const trackerGoogle: PlanResets = {
    labId: "google",
    source: "antigravityreset.net",
    url: ANTIGRAVITY_RESETS_URL,
    events: [
      { at: new Date("2026-12-01T06:19:52Z"), kind: "reset", scope: "gemini" },
      { at: new Date("2026-11-26T07:19:24Z"), kind: "reset", scope: "gemini" },
    ],
  };

  const replaced = withGoogleResets(baseSnapshot([anthropic, sparseGoogle]), trackerGoogle);
  expect(replaced.snapshot.planResets).toEqual([anthropic, trackerGoogle]);

  const appended = withGoogleResets(baseSnapshot([anthropic]), trackerGoogle);
  expect(appended.snapshot.planResets).toEqual([anthropic, trackerGoogle]);

  const fullPriors: PlanResets = { ...sparseGoogle, events: trackerGoogle.events };
  const kept = withGoogleResets(baseSnapshot([anthropic, fullPriors]), trackerGoogle);
  expect(kept.snapshot.planResets).toEqual([anthropic, fullPriors]);
});
