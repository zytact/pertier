import type { Selection } from "./selection.ts";

export type Comparison = {
  name: string;
  plans: Selection;
  models: Selection;
};

const STORAGE_KEY = "pertier:comparisons";

const sameName = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

const isSelection = (value: unknown): value is Selection =>
  value === "all" || (Array.isArray(value) && value.every((key) => typeof key === "string"));

const isComparison = (value: unknown): value is Comparison =>
  typeof value === "object" &&
  value !== null &&
  "name" in value &&
  typeof value.name === "string" &&
  value.name.trim() !== "" &&
  "plans" in value &&
  isSelection(value.plans) &&
  "models" in value &&
  isSelection(value.models);

export const upsertComparison = (
  comparisons: readonly Comparison[],
  next: Comparison,
): Comparison[] => {
  const index = comparisons.findIndex((comparison) => sameName(comparison.name, next.name));
  return index === -1 ? [...comparisons, next] : comparisons.with(index, next);
};

export const renameComparison = (
  comparisons: readonly Comparison[],
  from: string,
  to: string,
): Comparison[] | undefined => {
  const name = to.trim();
  const refused =
    name === "" ||
    comparisons.some((comparison) => comparison.name !== from && sameName(comparison.name, name));
  return refused
    ? undefined
    : comparisons.map((comparison) =>
        comparison.name === from ? { ...comparison, name } : comparison,
      );
};

export const parseComparisons = (raw: string | null): Comparison[] => {
  if (raw === null) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed
          .filter(isComparison)
          .map((comparison) => ({ ...comparison, name: comparison.name.trim() }))
          .reduce(upsertComparison, [])
      : [];
  } catch {
    return [];
  }
};

export const loadComparisons = () => {
  try {
    return parseComparisons(localStorage.getItem(STORAGE_KEY));
  } catch {
    return [];
  }
};

export const storeComparisons = (comparisons: readonly Comparison[]) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(comparisons));
  } catch {}
};
