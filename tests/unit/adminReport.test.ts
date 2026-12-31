// Unit tests for CSV escaping and admin validators.
import { describe, expect, it } from "vitest";
import { csvCell } from "@/services/adminOrders";
import { couponSchema, settingsSchema, statusChangeSchema } from "@/validators/admin";

describe("csvCell", () => {
  it("leaves plain values untouched", () => {
    expect(csvCell("SC-ABC-1234")).toBe("SC-ABC-1234");
    expect(csvCell(1690)).toBe("1690");
  });

  it("quotes commas, quotes and newlines", () => {
    expect(csvCell("House 1, Road 2")).toBe('"House 1, Road 2"');
    expect(csvCell('He said "hi"')).toBe('"He said ""hi"""');
    expect(csvCell("a\nb")).toBe('"a\nb"');
  });
});

describe("admin validators", () => {
  it("accepts a valid status change", () => {
    const r = statusChangeSchema.safeParse({
      orderId: "0123456789abcdef01234567",
      to: "confirmed",
    });
    expect(r.success).toBe(true);
  });

  it("rejects an unknown status", () => {
    const r = statusChangeSchema.safeParse({
      orderId: "0123456789abcdef01234567",
      to: "teleported",
    });
    expect(r.success).toBe(false);
  });

  it("uppercases and validates coupon codes", () => {
    const ok = couponSchema.safeParse({
      code: "eid10",
      type: "percent",
      value: 10,
      minOrder: 0,
      expiresAt: "",
      usageLimit: 0,
      isActive: true,
    });
    expect(ok.success).toBe(true);
    if (ok.success) expect(ok.data.code).toBe("EID10");

    const bad = couponSchema.safeParse({
      code: "x",
      type: "percent",
      value: 10,
      minOrder: 0,
      expiresAt: "",
      usageLimit: 0,
      isActive: true,
    });
    expect(bad.success).toBe(false);
  });

  it("requires the current password for settings changes", () => {
    const base = {
      bkash: { enabled: true, number: "01711111111", accountType: "personal", instructionsBn: "" },
      nagad: { enabled: false, number: "", accountType: "personal", instructionsBn: "" },
      deliveryChargeInsideDhaka: 70,
      deliveryChargeOutsideDhaka: 130,
      whatsappNumber: "",
      phoneNumber: "",
      address: "",
      facebookUrl: "",
    };
    expect(settingsSchema.safeParse({ ...base, currentPassword: "" }).success).toBe(false);
    expect(settingsSchema.safeParse({ ...base, currentPassword: "pw" }).success).toBe(true);
  });

  it("rejects a bad bKash number in settings", () => {
    const r = settingsSchema.safeParse({
      bkash: { enabled: true, number: "12345", accountType: "personal", instructionsBn: "" },
      nagad: { enabled: false, number: "", accountType: "personal", instructionsBn: "" },
      deliveryChargeInsideDhaka: 70,
      deliveryChargeOutsideDhaka: 130,
      whatsappNumber: "",
      phoneNumber: "",
      address: "",
      facebookUrl: "",
      currentPassword: "pw",
    });
    expect(r.success).toBe(false);
  });
});
