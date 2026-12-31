"use server";
// Server actions for checkout and order tracking.
// All input is Zod-validated; all prices come from the database.

import { checkoutSchema, quoteSchema, trackOrderSchema } from "@/validators/checkout";
import {
  CheckoutError,
  IdempotentReplay,
  createOrder,
  quoteTotals,
} from "@/services/checkout";
import type { OrderTotals } from "@/services/pricing";
import { checkRateLimit } from "@/services/rateLimit";
import { findOrderForTracking, type SafeOrder } from "@/services/orders";
import { sendNewOrderAlert } from "@/services/telegram";

type Result<T> = { ok: true; data: T } | { ok: false; error: string };

const GENERIC_ERROR = "কিছু একটা সমস্যা হয়েছে। একটু পরে আবার চেষ্টা করুন।";

export async function quoteAction(input: unknown): Promise<Result<OrderTotals>> {
  const parsed = quoteSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? GENERIC_ERROR };
  try {
    return { ok: true, data: await quoteTotals(parsed.data) };
  } catch (err) {
    if (err instanceof CheckoutError) return { ok: false, error: err.message };
    console.error("quoteAction failed:", (err as Error).message);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export interface PlacedOrder {
  orderNumber: string;
  codAmount: number;
  deliveryCharge: number;
}

export async function placeOrderAction(input: unknown): Promise<Result<PlacedOrder>> {
  const parsed = checkoutSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? GENERIC_ERROR };

  const allowed = await checkRateLimit("checkout", parsed.data.phone, 5, 3600);
  if (!allowed)
    return {
      ok: false,
      error: "এই নম্বর থেকে অনেকবার চেষ্টা হয়েছে। এক ঘণ্টা পরে আবার চেষ্টা করুন।",
    };

  try {
    const order = await createOrder(parsed.data);
    // Owner alert — fire and forget; a failure never fails the order.
    void sendNewOrderAlert({
      orderNumber: order.orderNumber,
      customerName: parsed.data.name,
      phone: parsed.data.phone,
      area: parsed.data.area,
      advanceAmount: order.advanceAmount,
      codAmount: order.codAmount,
      method: parsed.data.paymentMethod,
      trxId: parsed.data.trxId,
    }).catch(() => undefined);
    return { ok: true, data: order };
  } catch (err) {
    if (err instanceof IdempotentReplay)
      return {
        ok: true,
        data: {
          orderNumber: err.orderNumber,
          codAmount: err.codAmount,
          deliveryCharge: err.deliveryCharge,
        },
      };
    if (err instanceof CheckoutError) return { ok: false, error: err.message };
    console.error("placeOrderAction failed:", (err as Error).message);
    return { ok: false, error: GENERIC_ERROR };
  }
}

export async function trackOrderAction(input: unknown): Promise<Result<SafeOrder>> {
  const parsed = trackOrderSchema.safeParse(input);
  if (!parsed.success)
    return { ok: false, error: parsed.error.issues[0]?.message ?? GENERIC_ERROR };

  const allowed = await checkRateLimit("track", parsed.data.phone, 20, 3600);
  if (!allowed)
    return { ok: false, error: "অনেকবার চেষ্টা হয়েছে। একটু পরে আবার চেষ্টা করুন।" };

  try {
    const order = await findOrderForTracking(parsed.data.orderNumber, parsed.data.phone);
    if (!order)
      return {
        ok: false,
        error: "এই অর্ডার নম্বর ও ফোন নম্বরে কোনো অর্ডার পাওয়া যায়নি।",
      };
    return { ok: true, data: order };
  } catch (err) {
    console.error("trackOrderAction failed:", (err as Error).message);
    return { ok: false, error: GENERIC_ERROR };
  }
}
