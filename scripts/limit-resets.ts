import type { LimitResets } from "../src/data/types.ts";
import type { ResetEvent, Snapshot } from "./snapshot.ts";

const DAY_MS = 86_400_000;
const WINDOW_DAYS = 30;
const WEEKS_IN_WINDOW = WINDOW_DAYS / 7;
const LABS_WHOSE_RESET_RESTARTS_THE_WEEK = new Set(["openai"]);

const sum = (values: number[]) => values.reduce((total, value) => total + value, 0);

const weeksGranted = (events: ResetEvent[], now: number, restartsWeek: boolean) => {
  const reachesEveryone = events.filter((event) => !/affected/i.test(event.scope ?? ""));
  const inWindow = (at: number) => at > now - WINDOW_DAYS * DAY_MS && at <= now;

  const resetTimes = reachesEveryone
    .filter((event) => event.kind !== "banked")
    .map((event) => Date.parse(event.at))
    .toSorted((a, b) => a - b);
  const fromResets = sum(
    resetTimes.filter(inWindow).map((at) => {
      if (!restartsWeek) return 1;
      const previous = resetTimes.findLast((earlier) => earlier < at);
      if (previous === undefined) return 0.5;
      return 1 - (((at - previous) / DAY_MS) % 7) / 7;
    }),
  );

  const banked = reachesEveryone.filter(
    (event) => event.kind !== "reset" && inWindow(Date.parse(event.at)),
  );
  const fromBanked = (forFable: boolean) =>
    sum(
      banked.map((event) =>
        event.refills === "fable" ? (forFable ? 1 : 0.5) : restartsWeek ? 0.5 : 1,
      ),
    );

  return {
    count: reachesEveryone.filter((event) => inWindow(Date.parse(event.at))).length,
    weeks: fromResets + fromBanked(false),
    fableWeeks: banked.some((event) => event.refills === "fable")
      ? fromResets + fromBanked(true)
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
  return planResets.map(({ labId, events }) => {
    const { count, weeks, fableWeeks } = weeksGranted(
      events,
      now,
      LABS_WHOSE_RESET_RESTARTS_THE_WEEK.has(labId),
    );
    const fableBoost = fableWeeks === undefined ? undefined : boostFrom(fableWeeks);
    return {
      seller: labNames.get(labId) ?? labId,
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
