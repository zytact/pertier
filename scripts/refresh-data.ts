import { writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import {
  ANTIGRAVITY_RESETS_URL,
  needsGoogleResetsOverride,
  parseAntigravityResets,
  replaceGoogleResets,
} from "./antigravity-resets.ts";
import { buildPerTier } from "./build-per-tier.ts";
import { Snapshot } from "./snapshot.ts";

const DATASET_URL = "https://mypriors.com/api/v1/dataset";
const OUTPUT = new URL("../src/data/generated.ts", import.meta.url);
const HEADERS = { "User-Agent": "pertier-refresh" };

const fetchOk = async (url: string) => {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
};

const dataset = gunzipSync(await (await fetchOk(DATASET_URL)).arrayBuffer());
const snapshot = Snapshot.assert(JSON.parse(dataset.toString()));
if (snapshot.planResets && needsGoogleResetsOverride(snapshot.planResets)) {
  const googleResets = parseAntigravityResets(await (await fetchOk(ANTIGRAVITY_RESETS_URL)).text());
  snapshot.planResets = replaceGoogleResets(snapshot.planResets, googleResets);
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
