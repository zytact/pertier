import { type } from "arktype";
import type { PlanResets, ResetEvent, Snapshot } from "./snapshot.ts";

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
  value.replace(/&(?:quot|#34|#x22|#39|#x27|lt|gt|amp);/g, (entity) => HTML_ENTITIES[entity]);

const isResetKind = (kind: string): kind is ResetEvent["kind"] =>
  kind === "reset" || kind === "banked" || kind === "both";

export const parseAntigravityResets = (html: string): PlanResets => {
  const match = html.match(/data-seed="([^"]+)"/);
  if (!match) throw new Error("antigravityreset.net page is missing data-seed");
  const { events } = SeedPayload.assert(JSON.parse(decodeHtmlEntities(match[1])));
  const resets = events.flatMap(({ at, kind, scope }) =>
    isResetKind(kind) ? [{ at, kind, ...(scope === undefined ? {} : { scope }) }] : [],
  );
  if (resets.length === 0) throw new Error("antigravityreset.net returned no reset events");
  return {
    labId: "google",
    source: ANTIGRAVITY_RESETS_SOURCE,
    url: ANTIGRAVITY_RESETS_URL,
    events: resets,
  };
};

export const withGoogleResets = (snapshot: Snapshot, googleResets: PlanResets): Snapshot => {
  const current = snapshot.snapshot.planResets ?? [];
  const existing = current.find((entry) => entry.labId === "google");
  if ((existing?.events.length ?? 0) >= googleResets.events.length) return snapshot;
  const planResets = existing
    ? current.map((entry) => (entry.labId === "google" ? googleResets : entry))
    : [...current, googleResets];
  return {
    ...snapshot,
    snapshot: {
      ...snapshot.snapshot,
      planResets,
    },
  };
};
