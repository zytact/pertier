const smallUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumSignificantDigits: 2,
});

const largeUsd = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 2,
});

const compact = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumSignificantDigits: 3,
});

export const formatUsd = (value: number) => (value < 1 ? smallUsd : largeUsd).format(value);

export const formatFee = (value: number) => largeUsd.format(value).replace(/\.00$/, "");

export const formatCount = (value: number) => compact.format(value);

export const formatMultiple = (value: number) =>
  `${value < 10 ? value.toFixed(1) : Math.round(value)}x`;
