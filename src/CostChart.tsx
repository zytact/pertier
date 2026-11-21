import type { ModelCost } from "./cost.ts";
import type { Confidence } from "./data/types.ts";
import type { View } from "./view.ts";

const UNCERTAIN: ReadonlySet<Confidence> = new Set(["low", "preliminary", "assumed"]);
const FEW_USERS = 100;

const barColor = (labColor: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(labColor.slice(start, start + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 60 ? labColor : "var(--fg-2)";
};

type Props = {
  rows: ModelCost[];
  view: View;
};

export function CostChart({ rows, view }: Props) {
  if (rows.length === 0) {
    return (
      <p className="py-16 text-center text-sm text-fg-3">
        No model on this plan has the reasoning efforts you picked.
      </p>
    );
  }

  const max = Math.max(...rows.flatMap((row) => row.efforts.map(view.measure)));

  return (
    <div className="flex flex-col gap-7">
      {rows.map(({ model, confidence, efforts }) => {
        const color = barColor(model.color);
        return (
          <section key={model.id} data-testid="model-row" aria-label={model.name}>
            <header className="mb-2 flex flex-wrap items-baseline gap-x-2">
              <span
                aria-hidden
                className="size-2 self-center rounded-full"
                style={{ background: color }}
              />
              <h3 className="text-[15px] font-semibold">{model.name}</h3>
              <span className="text-xs text-fg-3">{model.lab}</span>
              {UNCERTAIN.has(confidence) && (
                <span className="text-xs text-fg-3">· {confidence} confidence allowance</span>
              )}
            </header>
            <ul className="flex flex-col gap-1.5">
              {efforts.map((effort) => (
                <li
                  key={effort.effort}
                  data-testid="effort-row"
                  data-effort={effort.effort}
                  className="grid grid-cols-[56px_1fr] items-center gap-x-3 text-sm sm:grid-cols-[64px_1fr_260px]"
                >
                  <span className="text-xs text-fg-2">{effort.effort}</span>
                  <span className="h-2.5 rounded-sm bg-line">
                    <span
                      className="block h-full rounded-sm"
                      style={{
                        width: `${Math.max((view.measure(effort) / max) * 100, 0.6)}%`,
                        background: color,
                      }}
                    />
                  </span>
                  <span className="col-start-2 flex items-baseline gap-2 tabular-nums sm:col-start-3">
                    <span data-testid="value" className="font-medium">
                      {view.value(effort)}
                    </span>
                    <span className="text-xs text-fg-3">
                      {view.detail(effort)}
                      {effort.users < FEW_USERS && ` · ${effort.users} users`}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
