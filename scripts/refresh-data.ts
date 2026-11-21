import { writeFileSync } from "node:fs";
import { buildPerTier } from "./build-per-tier.ts";
import { Snapshot } from "./snapshot.ts";

const SNAPSHOT_URL = "https://mypriors.com/api/snapshot";
const OUTPUT = new URL("../src/data/generated.ts", import.meta.url);

const response = await fetch(SNAPSHOT_URL, { headers: { "User-Agent": "pertier-refresh" } });
if (!response.ok) throw new Error(`${SNAPSHOT_URL} answered ${response.status}`);

const perTier = buildPerTier(Snapshot.assert(await response.json()));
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
