import { useEffect, useRef, useState } from "react";
import type { Plan } from "./data/types.ts";
import { formatFee } from "./format.ts";

type Props = {
  plans: Plan[];
  selected: Plan;
  onSelect: (plan: Plan) => void;
};

export function PlanPicker({ plans, selected, onSelect }: Props) {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const focusSearch = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement;
      if (event.key !== "/" || typing) return;
      event.preventDefault();
      search.current?.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, []);

  const needle = query.trim().toLowerCase();
  const matches = plans.filter((plan) =>
    `${plan.seller} ${plan.name}`.toLowerCase().includes(needle),
  );
  const sellers = Map.groupBy(matches, (plan) => plan.seller);

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline gap-2">
        <h2 className="text-[17px] font-semibold">Plans</h2>
        <span className="text-xs text-fg-3">{plans.length}</span>
      </div>
      <label className="flex items-center gap-2 border-b border-line-2 pb-2 text-sm">
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0 text-fg-3">
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <input
          ref={search}
          type="search"
          aria-label="Find plans"
          placeholder="Find plans"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full bg-transparent outline-none placeholder:text-fg-3"
        />
        <kbd className="hidden font-sans text-xs text-fg-3 md:inline">/</kbd>
      </label>
      {sellers.size === 0 && <p className="text-sm text-fg-3">No plan matches "{query}".</p>}
      {[...sellers].map(([seller, sellerPlans]) => (
        <section key={seller} className="flex flex-col gap-0.5">
          <h3 className="mb-1 text-[13px] font-semibold">{seller}</h3>
          {sellerPlans.map((plan) => {
            const active = plan.name === selected.name;
            return (
              <button
                key={plan.name}
                type="button"
                data-testid="plan"
                aria-pressed={active}
                onClick={() => onSelect(plan)}
                className={`-mx-2 flex items-center justify-between gap-3 rounded-md px-2 py-1 text-left text-sm transition-colors hover:bg-hover ${active ? "bg-hover text-fg" : "text-fg-2"}`}
              >
                <span className="truncate">{plan.name}</span>
                <span className={`shrink-0 tabular-nums ${active ? "text-accent" : "text-fg-3"}`}>
                  {formatFee(plan.feeUsd)}
                </span>
              </button>
            );
          })}
        </section>
      ))}
    </div>
  );
}
