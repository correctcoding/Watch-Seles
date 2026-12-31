// Unit tests: input validation, including MongoDB operator injection attempts.
import { describe, expect, it } from "vitest";
import { bdPhoneSchema, trxIdSchema } from "@/validators/common";
import { checkoutSchema } from "@/validators/checkout";
import { assertAdmin, NotAdminError } from "@/lib/adminAssert";

describe("BD phone validation", () => {
  it("accepts valid numbers", () => {
    expect(bdPhoneSchema.safeParse("01712345678").success).toBe(true);
    expect(bdPhoneSchema.safeParse("01915555555").success).toBe(true);
  });
  it("rejects invalid numbers", () => {
    for (const bad of ["0171234567", "017123456789", "02123456789", "8801712345678", "abc"]) {
      expect(bdPhoneSchema.safeParse(bad).success).toBe(false);
    }
  });
});

describe("TrxID validation", () => {
  it("accepts alphanumeric ids", () => {
    expect(trxIdSchema.safeParse("9AB7XYZ123").success).toBe(true);
  });
  it("rejects symbols and short ids", () => {
    expect(trxIdSchema.safeParse("{$gt:1}").success).toBe(false);
    expect(trxIdSchema.safeParse("abc").success).toBe(false);
  });
});

describe("checkout schema blocks operator injection", () => {
  it("rejects objects where strings are expected", () => {
    const result = checkoutSchema.safeParse({
      name: { $gt: "" },
      phone: "01712345678",
      address: "Some full address, Dhaka",
      area: "inside_dhaka",
      paymentMethod: "bkash",
      senderNumber: "01712345678",
      trxId: "ABCDEF1234",
      idempotencyKey: "4c5e0df0-98a1-4a9f-9af9-111111111111",
      items: [{ productId: "a".repeat(24), sku: "X-1", quantity: 1 }],
    });
    expect(result.success).toBe(false);
  });
});

describe("admin guard", () => {
  it("rejects missing session and non-admin roles", () => {
    expect(() => assertAdmin(null)).toThrow(NotAdminError);
    expect(() => assertAdmin({ user: { id: "1", role: "customer" } })).toThrow(NotAdminError);
    expect(() => assertAdmin({ user: { role: "admin" } })).toThrow(NotAdminError);
  });
  it("accepts an admin session", () => {
    expect(assertAdmin({ user: { id: "1", name: "Boss", role: "admin" } })).toEqual({
      id: "1",
      name: "Boss",
    });
  });
});
