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

const fetchOk = async (url: string) => {
  const response = await fetch(url, { headers: HEADERS });
  if (!response.ok) throw new Error(`${url} answered ${response.status}`);
  return response;
};

const snapshot = Snapshot.assert(await (await fetchOk(SNAPSHOT_URL)).json());
if (snapshot.snapshot.planResets && needsGoogleResetsOverride(snapshot.snapshot.planResets)) {
  const googleResets = parseAntigravityResets(await (await fetchOk(ANTIGRAVITY_RESETS_URL)).text());
  snapshot.snapshot.planResets = replaceGoogleResets(snapshot.snapshot.planResets, googleResets);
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
