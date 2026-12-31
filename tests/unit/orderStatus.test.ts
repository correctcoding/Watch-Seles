// Unit tests: order status state machine.
import { describe, expect, it } from "vitest";
import {
  allowedNextStatuses,
  canTransition,
  shouldReleaseTrxId,
  shouldRestoreStock,
} from "@/services/orderStatus";

describe("order status machine", () => {
  it("allows only the specified transitions", () => {
    expect(canTransition("payment_review", "confirmed")).toBe(true);
    expect(canTransition("payment_review", "rejected")).toBe(true);
    expect(canTransition("payment_review", "cancelled")).toBe(true);
    expect(canTransition("confirmed", "shipped")).toBe(true);
    expect(canTransition("confirmed", "cancelled")).toBe(true);
    expect(canTransition("shipped", "delivered")).toBe(true);
    expect(canTransition("shipped", "returned")).toBe(true);
    expect(canTransition("delivered", "returned")).toBe(true);
  });

  it("blocks everything else", () => {
    expect(canTransition("payment_review", "shipped")).toBe(false);
    expect(canTransition("payment_review", "delivered")).toBe(false);
    expect(canTransition("confirmed", "delivered")).toBe(false);
    expect(canTransition("delivered", "cancelled")).toBe(false);
    expect(canTransition("cancelled", "confirmed")).toBe(false);
    expect(canTransition("rejected", "confirmed")).toBe(false);
    expect(allowedNextStatuses("returned")).toEqual([]);
  });

  it("stock restore + trxId release flags", () => {
    expect(shouldRestoreStock("cancelled")).toBe(true);
    expect(shouldRestoreStock("rejected")).toBe(true);
    expect(shouldRestoreStock("returned")).toBe(true);
    expect(shouldRestoreStock("confirmed")).toBe(false);
    expect(shouldReleaseTrxId("cancelled")).toBe(true);
    expect(shouldReleaseTrxId("rejected")).toBe(true);
    expect(shouldReleaseTrxId("returned")).toBe(false); // money already settled
  });
});
