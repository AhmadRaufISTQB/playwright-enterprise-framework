import { Pricing } from '@data/catalog';

/** 4999 -> "$49.99" (matches how the store displays prices). */
export const formatCents = (cents: number): string => `$${(cents / 100).toFixed(2)}`;

/** "$49.99" -> 4999 */
export const parseMoney = (text: string): number => Math.round(Number(text.replace(/[^0-9.]/g, '')) * 100);

/** Independent oracle for order totals, so tests do not trust the system's own maths. */
export function expectedTotals(subtotal: number) {
  const tax = Math.round(subtotal * Pricing.taxRate);
  return { subtotal, shipping: Pricing.shippingFlat, tax, total: subtotal + Pricing.shippingFlat + tax };
}
