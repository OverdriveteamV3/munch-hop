/** Money helpers — all ledger math in integer cents. */

export function dollarsToCents(amount: number): number {
  return Math.round(amount * 100);
}

export function centsToDollars(cents: number): number {
  return cents / 100;
}

export function formatMoney(cents: number, currency = "USD"): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
  }).format(centsToDollars(cents));
}

export function multiplyPercent(cents: number, percent: number): number {
  return Math.round((cents * percent) / 100);
}

export function sumCents(...values: number[]): number {
  return values.reduce((a, b) => a + b, 0);
}