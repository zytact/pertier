import { expect, test } from "vite-plus/test";
import { limitResets } from "./limit-resets.ts";
import type { ResetEvent, Snapshot } from "./snapshot.ts";

const snapshotWith = (labId: string, events: ResetEvent[]): Snapshot => ({
  date: "2026-11-30",
  generatedAt: new Date("2026-11-30T00:00:00Z"),
  labs: [{ id: labId, name: "Seller", color: "#2B2B2B" }],
  models: [
    { id: "claude-opus-5.5", name: "Opus 5.5", labId },
    { id: "claude-fable-5.2", name: "Fable 5.2", labId },
  ],
  variants: [],
  observations: [],
  planResets: [{ labId, source: "one.example and two.example", events }],
});

const reset = (at: string, extra: Partial<ResetEvent> = {}): ResetEvent => ({
  at: new Date(`${at}T00:00:00Z`),
  kind: "reset",
  scope: "all",
  ...extra,
});

test("adds a whole week for each reset on top of the weekly limits", () => {
  const [resets] = limitResets(
    snapshotWith("anthropic", [
      reset("2026-10-01"),
      reset("2026-11-10"),
      reset("2026-11-20", { kind: "banked" }),
      reset("2026-11-25", { scope: "affected users" }),
    ]),
  );
  expect(resets).toMatchObject({
    seller: "Seller",
    sources: ["one.example", "two.example"],
    count: 2,
    boostByModel: {},
  });
  expect(resets.boost).toBeCloseTo(1 + 2 / (30 / 7));
});

test.each(["openai", "google"])(
  "adds only the remaining part of the week when a %s reset restarts it",
  (labId) => {
    const [resets] = limitResets(
      snapshotWith(labId, [
        reset("2026-11-08"),
        reset("2026-11-10"),
        reset("2026-11-20", { kind: "banked" }),
      ]),
    );
    expect(resets.count).toBe(3);
    expect(resets.boost).toBeCloseTo(1 + (0.5 + (1 - 2 / 7) + 0.5) / (30 / 7));
  },
);

test("gives Fable models the whole of a Fable-only grant", () => {
  const [resets] = limitResets(
    snapshotWith("anthropic", [reset("2026-11-20", { kind: "banked", refills: "fable" })]),
  );
  expect(resets.boost).toBeCloseTo(1 + 0.5 / (30 / 7));
  expect(resets.boostByModel).toEqual({ "claude-fable-5.2": 1 + 1 / (30 / 7) });
});
