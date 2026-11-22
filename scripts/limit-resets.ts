import type { LimitResets } from "../src/data/types.ts";
import type { ResetEvent, Snapshot } from "./snapshot.ts";

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 30;
const WEEKS_IN_WINDOW = WINDOW_DAYS / 7;

type Clock = "fixed" | "restart";
const CLOCKS: Record<string, Clock> = { openai: "restart" };

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const weeksGranted = (events: ResetEvent[], now: number, clock: Clock) => {
  const reachesEveryone = events.filter((event) => !/affected/i.test(event.scope ?? ""));
  const inWindow = (event: ResetEvent) =>
    event.at.getTime() > now - WINDOW_DAYS * DAY_MS && event.at.getTime() <= now;

  const resetTimes = reachesEveryone
    .filter((event) => event.kind !== "banked")
    .map((event) => event.at.getTime())
    .toSorted((a, b) => a - b);
  const fromResets = sum(
    reachesEveryone
      .filter((event) => event.kind !== "banked" && inWindow(event))
      .map(({ at }) => {
        if (clock === "fixed") return 1;
        const previous = resetTimes.findLast((earlier) => earlier < at.getTime());
        if (previous === undefined) return 0.5;
        return 1 - (((at.getTime() - previous) / DAY_MS) % 7) / 7;
      }),
  );

  const grants = reachesEveryone.filter((event) => event.kind !== "reset" && inWindow(event));
  const fromGrants = (model: "fable" | "other") =>
    sum(
      grants.map((event) => {
        if (event.refills === "fable") return model === "fable" ? 1 : 0.5;
        return clock === "fixed" ? 1 : 0.5;
      }),
    );

  return {
    count: reachesEveryone.filter(inWindow).length,
    weeks: fromResets + fromGrants("other"),
    fableWeeks: grants.some((event) => event.refills === "fable")
      ? fromResets + fromGrants("fable")
      : undefined,
  };
};

const boostFrom = (weeks: number) => 1 + weeks / WEEKS_IN_WINDOW;

export const limitResets = ({
  date,
  generatedAt,
  labs,
  models,
  planResets = [],
}: Snapshot["snapshot"]): LimitResets[] => {
  const now = Date.parse(generatedAt ?? `${date}T23:59:59Z`);
  const labNames = new Map(labs.map((lab) => [lab.id, lab.name]));
  return planResets.map(({ labId, source, url, events }) => {
    const { count, weeks, fableWeeks } = weeksGranted(events, now, CLOCKS[labId] ?? "fixed");
    const fableBoost = fableWeeks === undefined ? undefined : boostFrom(fableWeeks);
    return {
      seller: labNames.get(labId) ?? labId,
      source,
      sourceUrl: url,
      count,
      boost: boostFrom(weeks),
      boostByModel:
        fableBoost === undefined
          ? {}
          : Object.fromEntries(
              models
                .filter((model) => model.labId === labId && model.id.startsWith("claude-fable-"))
                .map((model) => [model.id, fableBoost]),
            ),
    };
  });
};
