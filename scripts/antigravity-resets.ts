import { type } from "arktype";
import { ResetKind, type PlanResets, type Snapshot } from "./snapshot.ts";

export const ANTIGRAVITY_RESETS_URL = "https://antigravityreset.net/";
const ANTIGRAVITY_RESETS_SOURCE = "antigravityreset.net";

const SeedEvent = type({
  at: "string.date.iso.parse",
  kind: "string",
  "scope?": "string",
});

const SeedPayload = type({
  events: SeedEvent.array(),
});

const HTML_ENTITIES: Record<string, string> = {
  "&quot;": '"',
  "&#34;": '"',
  "&#x22;": '"',
  "&#39;": "'",
  "&#x27;": "'",
  "&lt;": "<",
  "&gt;": ">",
  "&amp;": "&",
};

const decodeHtmlEntities = (value: string) =>
  value.replace(/&[a-z0-9#]+;/gi, (entity) => HTML_ENTITIES[entity] ?? entity);

export const parseAntigravityResets = (html: string): PlanResets => {
  const match = html.match(/data-seed="([^"]+)"/);
  if (!match) throw new Error("antigravityreset.net page is missing data-seed");
  const { events } = SeedPayload.assert(JSON.parse(decodeHtmlEntities(match[1])));
  const resets = events.flatMap(({ at, kind, scope }) =>
    ResetKind.allows(kind) ? [{ at, kind, ...(scope === undefined ? {} : { scope }) }] : [],
  );
  if (resets.length === 0) throw new Error("antigravityreset.net returned no reset events");
  return {
    labId: "google",
    source: ANTIGRAVITY_RESETS_SOURCE,
    url: ANTIGRAVITY_RESETS_URL,
    events: resets,
  };
};

export const needsGoogleResetsOverride = (snapshot: Snapshot): boolean => {
  const existing = snapshot.snapshot.planResets?.find((entry) => entry.labId === "google");
  return existing !== undefined && existing.events.length <= 1;
};

export const replaceGoogleResets = (snapshot: Snapshot, googleResets: PlanResets): Snapshot => {
  if (!needsGoogleResetsOverride(snapshot)) return snapshot;
  return {
    ...snapshot,
    snapshot: {
      ...snapshot.snapshot,
      planResets: snapshot.snapshot.planResets?.map((entry) =>
        entry.labId === "google" ? googleResets : entry,
      ),
    },
  };
};
