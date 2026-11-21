export const visibleColor = (labColor: string) => {
  const [r, g, b] = [1, 3, 5].map((start) => parseInt(labColor.slice(start, start + 2), 16));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 60 ? labColor : "var(--fg-2)";
};
