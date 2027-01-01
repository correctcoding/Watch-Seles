// Unit tests for account + review validators.
import { describe, expect, it } from "vitest";
import {
  registerSchema,
  changePasswordSchema,
  reviewSchema,
} from "@/validators/account";

describe("registerSchema", () => {
  const valid = {
    name: "Rahim",
    email: "rahim.dhk@gmail.com",
    phone: "01712345678",
    password: "long-enough-pw",
    confirmPassword: "long-enough-pw",
  };

  it("accepts a valid registration", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejects a non-Gmail address", () => {
    expect(
      registerSchema.safeParse({ ...valid, email: "rahim@yahoo.com" }).success,
    ).toBe(false);
  });

  it("rejects mismatched passwords", () => {
    expect(
      registerSchema.safeParse({ ...valid, confirmPassword: "different-pw-1" })
        .success,
    ).toBe(false);
  });

  it("rejects a short password and a bad phone", () => {
    expect(
      registerSchema.safeParse({
        ...valid,
        password: "short",
        confirmPassword: "short",
      }).success,
    ).toBe(false);
    expect(
      registerSchema.safeParse({ ...valid, phone: "01212345678" }).success,
    ).toBe(false);
  });
});

describe("changePasswordSchema", () => {
  it("requires an 8+ char new password", () => {
    expect(
      changePasswordSchema.safeParse({ currentPassword: "x", newPassword: "1234567" })
        .success,
    ).toBe(false);
    expect(
      changePasswordSchema.safeParse({ currentPassword: "x", newPassword: "12345678" })
        .success,
    ).toBe(true);
  });
});

describe("reviewSchema", () => {
  const base = {
    productId: "0123456789abcdef01234567",
    orderNumber: "SC-AB12-CD34",
    phone: "01712345678",
    rating: 5,
    text: "খুব ভালো ঘড়ি, সময়মতো পেয়েছি।",
  };

  it("accepts a valid review and uppercases the order number", () => {
    const r = reviewSchema.safeParse({ ...base, orderNumber: "sc-ab12-cd34" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.orderNumber).toBe("SC-AB12-CD34");
  });

  it("rejects rating outside 1..5 and too-short text", () => {
    expect(reviewSchema.safeParse({ ...base, rating: 6 }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, rating: 0 }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, text: "ছোট" }).success).toBe(false);
  });

  it("rejects a malformed order number", () => {
    expect(
      reviewSchema.safeParse({ ...base, orderNumber: "SC-12-34" }).success,
    ).toBe(false);
  });
});
