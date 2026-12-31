// Unit tests: pricing rules (subtotal, coupon, delivery charge, COD amount).
import { describe, expect, it } from "vitest";
import {
  calcDeliveryCharge,
  calcDiscount,
  calcSubtotal,
  calcTotals,
} from "@/services/pricing";

const charges = { insideDhaka: 70, outsideDhaka: 130 };

describe("pricing", () => {
  it("calculates subtotal", () => {
    expect(calcSubtotal([{ unitPrice: 850, quantity: 2 }, { unitPrice: 650, quantity: 1 }])).toBe(2350);
  });

  it("percent coupon floors the discount", () => {
    expect(calcDiscount(999, { type: "percent", value: 10, minOrder: 0 })).toBe(99);
  });

  it("fixed coupon", () => {
    expect(calcDiscount(1000, { type: "fixed", value: 150, minOrder: 0 })).toBe(150);
  });

  it("coupon below minimum order gives no discount", () => {
    expect(calcDiscount(400, { type: "percent", value: 10, minOrder: 500 })).toBe(0);
  });

  it("discount never exceeds subtotal", () => {
    expect(calcDiscount(100, { type: "fixed", value: 500, minOrder: 0 })).toBe(100);
  });

  it("delivery charge by area", () => {
    expect(calcDeliveryCharge("inside_dhaka", charges)).toBe(70);
    expect(calcDeliveryCharge("outside_dhaka", charges)).toBe(130);
  });

  it("totals: COD = subtotal - discount; advance = delivery charge only", () => {
    const totals = calcTotals(
      [{ unitPrice: 850, quantity: 1 }],
      { type: "percent", value: 10, minOrder: 500 },
      "outside_dhaka",
      charges,
    );
    expect(totals).toEqual({ subtotal: 850, discount: 85, deliveryCharge: 130, codAmount: 765 });
  });
});
