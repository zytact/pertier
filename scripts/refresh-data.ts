import { writeFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";
import { buildPerTier } from "./build-per-tier.ts";
import { Snapshot } from "./snapshot.ts";

const DATASET_URL = "https://mypriors.com/api/v1/dataset";
const OUTPUT = new URL("../src/data/generated.ts", import.meta.url);
const HEADERS = { "User-Agent": "pertier-refresh" };

const response = await fetch(DATASET_URL, { headers: HEADERS });
if (!response.ok) throw new Error(`${DATASET_URL} answered ${response.status}`);
const dataset = gunzipSync(await response.arrayBuffer());
const snapshot = Snapshot.assert(JSON.parse(dataset.toString()));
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
