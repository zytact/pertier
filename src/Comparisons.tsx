import { useRef, useState } from "react";
import {
  type Comparison,
  loadComparisons,
  renameComparison,
  storeComparisons,
  upsertComparison,
} from "./comparisons.ts";

type Props = {
  current: Omit<Comparison, "name">;
  canSave: boolean;
  isActive: (comparison: Comparison) => boolean;
  onApply: (comparison: Comparison) => void;
};

type Draft = { kind: "save" } | { kind: "rename"; name: string };

type NameFormProps = {
  label: string;
  initial: string;
  submitLabel: string;
  accepts: (name: string) => boolean;
  onSubmit: (name: string) => void;
  onCancel: () => void;
};

function NameForm({ label, initial, submitLabel, accepts, onSubmit, onCancel }: NameFormProps) {
  const [name, setName] = useState(initial);
  const trimmed = name.trim();
  const valid = trimmed !== "" && accepts(trimmed);

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (valid) onSubmit(trimmed);
      }}
      onKeyDown={(event) => {
        if (event.key === "Escape") onCancel();
      }}
      className="flex min-w-0 flex-1 items-center gap-2 border-b border-line-2 pb-2 text-sm"
    >
      <input
        autoFocus
        aria-label={label}
        placeholder="Name this comparison"
        value={name}
        onChange={(event) => setName(event.target.value)}
        onFocus={(event) => event.target.select()}
        className="w-full bg-transparent outline-none placeholder:text-fg-3"
      />
      <button
        type="submit"
        disabled={!valid}
        className="shrink-0 text-fg-2 hover:text-fg disabled:text-fg-3"
      >
        {submitLabel}
      </button>
    </form>
  );
}

export function Comparisons({ current, canSave, isActive, onApply }: Props) {
  const [comparisons, setComparisons] = useState(loadComparisons);
  const [draft, setDraft] = useState<Draft>();
  const [renamed, setRenamed] = useState<string>();
  const saveButton = useRef<HTMLButtonElement>(null);
  const saving = draft?.kind === "save";

  const update = (next: Comparison[]) => {
    setComparisons(next);
    storeComparisons(next);
  };

  const closeSave = () => {
    setDraft(undefined);
    saveButton.current?.focus();
  };

  const closeRename = (name: string) => {
    setDraft(undefined);
    setRenamed(name);
  };

  return (
    <section className="flex flex-col gap-3">
      <div className="flex items-baseline gap-2">
        <h2 className="text-[17px] font-semibold">Comparisons</h2>
        <button
          ref={saveButton}
          type="button"
          aria-label={saving ? "Cancel saving" : "Save this comparison"}
          onClick={() => {
            if (saving) return closeSave();
            setRenamed(undefined);
            setDraft({ kind: "save" });
          }}
          disabled={!saving && !canSave}
          className="ml-auto text-sm text-fg-2 hover:text-fg disabled:text-fg-3"
        >
          {saving ? "Cancel" : "Save"}
        </button>
      </div>
      {saving && (
        <NameForm
          label="Comparison name"
          initial=""
          submitLabel="Add"
          accepts={() => canSave}
          onSubmit={(name) => {
            update(upsertComparison(comparisons, { name, ...current }));
            closeSave();
          }}
          onCancel={closeSave}
        />
      )}
      {comparisons.length === 0 && !saving && (
        <p className="text-xs text-fg-3">
          Save the plans and models you picked to reopen them in one click. They stay in this
          browser.
        </p>
      )}
      {comparisons.length > 0 && (
        <div className="flex flex-col gap-0.5">
          {comparisons.map((comparison) => {
            const active = isActive(comparison);
            if (draft?.kind === "rename" && draft.name === comparison.name) {
              return (
                <div key={comparison.name} className="flex py-1">
                  <NameForm
                    label={`New name for ${comparison.name}`}
                    initial={comparison.name}
                    submitLabel="Rename"
                    accepts={(name) =>
                      renameComparison(comparisons, comparison.name, name) !== undefined
                    }
                    onSubmit={(name) => {
                      const next = renameComparison(comparisons, comparison.name, name);
                      if (next) update(next);
                      closeRename(name);
                    }}
                    onCancel={() => closeRename(comparison.name)}
                  />
                </div>
              );
            }
            return (
              <div key={comparison.name} className="-mx-2 flex items-center gap-1">
                <button
                  type="button"
                  data-testid="comparison"
                  aria-pressed={active}
                  onClick={() => onApply(comparison)}
                  className={`flex min-w-0 flex-1 items-center gap-3 rounded-md px-2 py-1 text-left text-sm transition-colors hover:bg-hover ${active ? "text-fg" : "text-fg-3"}`}
                >
                  <span className="truncate">{comparison.name}</span>
                  <span
                    aria-hidden
                    className="ml-auto size-2 shrink-0 rounded-full border border-accent"
                    style={{ background: active ? "var(--accent)" : "transparent" }}
                  />
                </button>
                <button
                  type="button"
                  autoFocus={comparison.name === renamed}
                  aria-label={`Rename ${comparison.name}`}
                  onClick={() => setDraft({ kind: "rename", name: comparison.name })}
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-fg-3 hover:bg-hover hover:text-fg"
                >
                  <svg aria-hidden viewBox="0 0 16 16" className="size-3.5">
                    <path
                      d="M10.5 2.5l3 3L6 13H3v-3z"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.4"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
                <button
                  type="button"
                  aria-label={`Delete ${comparison.name}`}
                  onClick={() =>
                    update(comparisons.filter((entry) => entry.name !== comparison.name))
                  }
                  className="flex size-6 shrink-0 items-center justify-center rounded-md text-fg-3 hover:bg-hover hover:text-fg"
                >
                  ×
                </button>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
