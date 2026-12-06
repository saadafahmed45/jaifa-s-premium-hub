import type { CurrencyCode } from "@/types/store";

export function formatPrice(
  amountBDT: number,
  amountUSD: number,
  currency: CurrencyCode = "BDT"
): string {
  if (currency === "USD") {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      maximumFractionDigits: 0,
    }).format(amountUSD);
  }
  return `৳${new Intl.NumberFormat("en-IN", {
    maximumFractionDigits: 0,
  }).format(amountBDT)}`;
}

export function getDiscountPercent(
  price: number,
  compareAt?: number | null
): number | null {
  if (!compareAt || compareAt <= price) return null;
  return Math.round(((compareAt - price) / compareAt) * 100);
}

export function generateOrderNumber(): string {
  const datePart = new Date().toISOString().slice(2, 10).replace(/-/g, "");
  const randPart = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `JF-${datePart}-${randPart}`;
}
