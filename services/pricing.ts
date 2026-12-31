// Pure pricing rules — unit tested. All money is whole taka integers.
// The server ALWAYS computes totals from DB prices; browser values are ignored.

export interface PricedItem {
  unitPrice: number;
  quantity: number;
}

export interface CouponRule {
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
}

export type Area = "inside_dhaka" | "outside_dhaka";

export interface DeliveryCharges {
  insideDhaka: number;
  outsideDhaka: number;
}

export function calcSubtotal(items: PricedItem[]): number {
  return items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
}

/** Discount in taka. Returns 0 when the coupon does not apply. */
export function calcDiscount(subtotal: number, coupon: CouponRule | null): number {
  if (!coupon) return 0;
  if (subtotal < coupon.minOrder) return 0;
  const raw =
    coupon.type === "percent"
      ? Math.floor((subtotal * coupon.value) / 100)
      : coupon.value;
  return Math.min(raw, subtotal); // discount can never exceed the subtotal
}

export function calcDeliveryCharge(area: Area, charges: DeliveryCharges): number {
  return area === "inside_dhaka" ? charges.insideDhaka : charges.outsideDhaka;
}

export interface OrderTotals {
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  /** Paid in advance by bKash/Nagad. COD on: delivery charge only.
   *  COD off (any non-COD item in the order): full amount + charge. */
  advanceAmount: number;
  /** Collected in cash on delivery. 0 when COD is off. */
  codAmount: number;
}

export function calcTotals(
  items: PricedItem[],
  coupon: CouponRule | null,
  area: Area,
  charges: DeliveryCharges,
  codAllowed = true,
): OrderTotals {
  const subtotal = calcSubtotal(items);
  const discount = calcDiscount(subtotal, coupon);
  const deliveryCharge = calcDeliveryCharge(area, charges);
  const payable = subtotal - discount;
  return {
    subtotal,
    discount,
    deliveryCharge,
    advanceAmount: codAllowed ? deliveryCharge : payable + deliveryCharge,
    codAmount: codAllowed ? payable : 0,
  };
}
