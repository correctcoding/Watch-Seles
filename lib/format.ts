// Money and small display helpers. Prices are whole taka integers.

import type { Product } from "@/types/catalog";

export function formatTaka(amount: number): string {
  return `\u09F3${amount.toLocaleString("en-US")}`;
}

/** Lowest variant price of a product. */
export function minPrice(product: Product): number {
  return Math.min(...product.variants.map((v) => v.price));
}

/** "৳550" or "৳550 – ৳750" when variants differ in price. */
export function priceLabel(product: Product): string {
  const prices = product.variants.map((v) => v.price);
  const min = Math.min(...prices);
  const max = Math.max(...prices);
  return min === max
    ? formatTaka(min)
    : `${formatTaka(min)} \u2013 ${formatTaka(max)}`;
}

/** Total stock across variants. */
export function totalStock(product: Product): number {
  return product.variants.reduce((sum, v) => sum + v.stock, 0);
}
