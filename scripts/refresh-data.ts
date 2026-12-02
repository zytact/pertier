import { writeFileSync } from "node:fs";
import {
  ANTIGRAVITY_RESETS_URL,
  needsGoogleResetsOverride,
  parseAntigravityResets,
  replaceGoogleResets,
} from "./antigravity-resets.ts";
import { buildPerTier } from "./build-per-tier.ts";
import { Snapshot } from "./snapshot.ts";

const SNAPSHOT_URL = "https://mypriors.com/api/snapshot";
const OUTPUT = new URL("../src/data/generated.ts", import.meta.url);
const HEADERS = { "User-Agent": "pertier-refresh" };

const snapshotResponse = await fetch(SNAPSHOT_URL, { headers: HEADERS });
if (!snapshotResponse.ok) throw new Error(`${SNAPSHOT_URL} answered ${snapshotResponse.status}`);

let snapshot = Snapshot.assert(await snapshotResponse.json());
if (needsGoogleResetsOverride(snapshot)) {
  const trackerResponse = await fetch(ANTIGRAVITY_RESETS_URL, { headers: HEADERS });
  if (!trackerResponse.ok)
    throw new Error(`${ANTIGRAVITY_RESETS_URL} answered ${trackerResponse.status}`);
  snapshot = replaceGoogleResets(snapshot, parseAntigravityResets(await trackerResponse.text()));
}
const perTier = buildPerTier(snapshot);
writeFileSync(
  OUTPUT,
  [
    'import type { PerTier } from "./types.ts";',
    "",
    `export const perTier: PerTier = ${JSON.stringify(perTier, null, 2)};`,
    "",
  ].join("\n"),
);
console.log(
  `snapshot ${perTier.snapshotDate}: ${perTier.plans.length} plans, ${perTier.models.length} models, ${perTier.prices.length} prices`,
);
