import { useState } from "react";

export const readParams = (key: string) => new URLSearchParams(window.location.search).getAll(key);

export const writeParams = (key: string, values: readonly string[]) => {
  const params = new URLSearchParams(window.location.search);
  params.delete(key);
  for (const value of values) params.append(key, value);
  window.history.replaceState(null, "", params.size > 0 ? `?${params}` : window.location.pathname);
};

export const useUrlSelection = (param: string, all: readonly string[]) => {
  const [selected, setSelected] = useState<ReadonlySet<string>>(() => {
    const linked = readParams(param).filter((value) => all.includes(value));
    return new Set(linked.length > 0 ? linked : all);
  });

  const choose = (next: ReadonlySet<string>) => {
    setSelected(next);
    writeParams(param, next.size === all.length ? [] : [...next]);
  };

  const toggle = (key: string) => {
    const next = new Set(selected);
    if (!next.delete(key)) next.add(key);
    choose(next);
  };

  return {
    selected,
    toggle,
    selectAll: () => choose(new Set(all)),
    selectNone: () => choose(new Set()),
  };
};
