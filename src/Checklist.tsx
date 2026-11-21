import { useEffect, useRef, useState } from "react";

export type ChecklistItem = {
  key: string;
  label: string;
  group: string;
  detail?: string;
  color?: string;
};

type Props = {
  title: string;
  noun: string;
  testId: string;
  items: ChecklistItem[];
  selected: ReadonlySet<string>;
  onToggle: (key: string) => void;
  onSelectAll: () => void;
  onSelectNone: () => void;
  slashFocuses?: boolean;
};

export function Checklist({
  title,
  noun,
  testId,
  items,
  selected,
  onToggle,
  onSelectAll,
  onSelectNone,
  slashFocuses = false,
}: Props) {
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!slashFocuses) return;
    const focusSearch = (event: KeyboardEvent) => {
      const typing = event.target instanceof HTMLInputElement;
      if (event.key !== "/" || typing) return;
      event.preventDefault();
      search.current?.focus();
    };
    window.addEventListener("keydown", focusSearch);
    return () => window.removeEventListener("keydown", focusSearch);
  }, [slashFocuses]);

  const selectedCount = items.filter((item) => selected.has(item.key)).length;
  const needle = query.trim().toLowerCase();
  const groups = Map.groupBy(
    items.filter((item) => `${item.group} ${item.label}`.toLowerCase().includes(needle)),
    (item) => item.group,
  );

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-baseline gap-2">
        <h2 className="text-[17px] font-semibold">{title}</h2>
        <span data-testid={`${testId}-count`} className="text-xs text-fg-3">
          {selectedCount} of {items.length}
        </span>
        <div className="ml-auto flex gap-3 text-sm">
          <button
            type="button"
            aria-label={`Select all ${noun}s`}
            onClick={onSelectAll}
            disabled={selectedCount === items.length}
            className="text-fg-2 hover:text-fg disabled:text-fg-3"
          >
            All
          </button>
          <button
            type="button"
            aria-label={`Select no ${noun}s`}
            onClick={onSelectNone}
            disabled={selectedCount === 0}
            className="text-fg-2 hover:text-fg disabled:text-fg-3"
          >
            None
          </button>
        </div>
      </div>
      <label className="flex items-center gap-2 border-b border-line-2 pb-2 text-sm">
        <svg aria-hidden viewBox="0 0 16 16" className="size-3.5 shrink-0 text-fg-3">
          <circle cx="7" cy="7" r="5" fill="none" stroke="currentColor" strokeWidth="1.5" />
          <path d="m11 11 3.5 3.5" stroke="currentColor" strokeWidth="1.5" />
        </svg>
        <input
          ref={search}
          type="search"
          aria-label={`Find ${noun}s`}
          placeholder={`Find ${noun}s`}
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          className="w-full bg-transparent outline-none placeholder:text-fg-3"
        />
        {slashFocuses && <kbd className="hidden font-sans text-xs text-fg-3 md:inline">/</kbd>}
      </label>
      <div className="-mx-2 flex flex-col gap-4 px-2 md:max-h-[34vh] md:overflow-y-auto">
        {groups.size === 0 && (
          <p className="text-sm text-fg-3">
            No {noun} matches "{query}".
          </p>
        )}
        {[...groups].map(([group, groupItems]) => (
          <section key={group} className="flex flex-col gap-0.5">
            <h3 className="mb-1 text-[13px] font-semibold">{group}</h3>
            {groupItems.map((item) => {
              const active = selected.has(item.key);
              return (
                <button
                  key={item.key}
                  type="button"
                  data-testid={testId}
                  aria-pressed={active}
                  onClick={() => onToggle(item.key)}
                  className={`-mx-2 flex items-center gap-3 rounded-md px-2 py-1 text-left text-sm transition-colors hover:bg-hover ${active ? "text-fg" : "text-fg-3"}`}
                >
                  <span className="truncate">{item.label}</span>
                  {item.detail && (
                    <span className="ml-auto shrink-0 tabular-nums text-fg-3">{item.detail}</span>
                  )}
                  <span
                    aria-hidden
                    className={`size-2 shrink-0 rounded-full border ${item.detail ? "" : "ml-auto"}`}
                    style={{
                      borderColor: item.color ?? "var(--accent)",
                      background: active ? (item.color ?? "var(--accent)") : "transparent",
                    }}
                  />
                </button>
              );
            })}
          </section>
        ))}
      </div>
    </div>
  );
}
