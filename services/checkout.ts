// The money path: quote totals and create orders.
// Everything is recomputed on the server from DB prices, inside ONE
// MongoDB transaction: stock down + coupon count + order insert.
import mongoose from "mongoose";
import { connectDb } from "@/lib/db";
import { Product } from "@/models/Product";
import { Coupon } from "@/models/Coupon";
import { BlockedPhone } from "@/models/BlockedPhone";
import { Order, type OrderDoc, type OrderItemDoc } from "@/models/Order";
import { calcTotals, type CouponRule, type OrderTotals } from "./pricing";
import { generateOrderNumber } from "./orderNumber";
import { getSettings } from "./settings";
import type { CheckoutInput, QuoteInput } from "@/validators/checkout";

export class CheckoutError extends Error {} // message is safe to show (Bangla)

interface PricedOrderItem extends OrderItemDoc {
  unitPrice: number;
  quantity: number;
}

/** Load products and build order items with DB prices (never browser prices).
 *  codAllowed is true only when EVERY product in the order supports COD. */
async function priceItems(
  items: QuoteInput["items"],
): Promise<{ items: PricedOrderItem[]; codAllowed: boolean }> {
  const ids = items.map((i) => i.productId);
  const products = await Product.find({
    _id: { $in: ids },
    isPublished: true,
    isArchived: false,
  }).lean();
  const byId = new Map(products.map((p) => [String(p._id), p]));

  let codAllowed = true;
  const priced = items.map((item) => {
    const product = byId.get(item.productId);
    if (!product) throw new CheckoutError("একটি পণ্য আর পাওয়া যাচ্ছে না। কার্ট থেকে বাদ দিন।");
    const variant = product.variants.find((v) => v.sku === item.sku);
    if (!variant) throw new CheckoutError(`${product.name} — এই ভ্যারিয়েন্টটি আর নেই।`);
    if (variant.stock < item.quantity)
      throw new CheckoutError(`${product.name} (${variant.color}) — পর্যাপ্ত স্টক নেই।`);
    if (product.codAvailable === false) codAllowed = false;
    return {
      product: product._id,
      name: product.name,
      sku: variant.sku,
      color: variant.color,
      unitPrice: variant.price,
      quantity: item.quantity,
      image: product.images[0]?.url ?? "",
    };
  });
  return { items: priced, codAllowed };
}

async function findCoupon(code: string): Promise<CouponRule | null> {
  if (!code) return null;
  const coupon = await Coupon.findOne({ code, isActive: true }).lean();
  if (!coupon) throw new CheckoutError("কুপন কোডটি সঠিক নয়।");
  if (coupon.expiresAt && coupon.expiresAt < new Date())
    throw new CheckoutError("কুপনটির মেয়াদ শেষ হয়ে গেছে।");
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit)
    throw new CheckoutError("কুপনটির ব্যবহার সীমা শেষ।");
  return { type: coupon.type, value: coupon.value, minOrder: coupon.minOrder };
}

/** Server-side totals preview for the checkout page. */
export async function quoteTotals(input: QuoteInput): Promise<OrderTotals> {
  await connectDb();
  const [{ items, codAllowed }, coupon, settings] = [
    await priceItems(input.items),
    await findCoupon(input.couponCode),
    await getSettings(),
  ];
  const totals = calcTotals(
    items,
    coupon,
    input.area,
    {
      insideDhaka: settings.deliveryChargeInsideDhaka,
      outsideDhaka: settings.deliveryChargeOutsideDhaka,
    },
    codAllowed,
  );
  if (coupon && totals.discount === 0)
    throw new CheckoutError(
      `এই কুপনের জন্য ন্যূনতম অর্ডার ${coupon.minOrder} টাকা।`,
    );
  return totals;
}

export interface CreateOrderResult {
  orderNumber: string;
  codAmount: number;
  advanceAmount: number;
  deliveryCharge: number;
}

export async function createOrder(
  input: CheckoutInput,
): Promise<CreateOrderResult> {
  await connectDb();

  // Double submit / retry: same idempotency key returns the same order.
  const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
  if (existing) {
    return {
      orderNumber: existing.orderNumber,
      codAmount: existing.codAmount,
      advanceAmount: existing.advanceAmount ?? existing.deliveryCharge,
      deliveryCharge: existing.deliveryCharge,
    };
  }

  const blocked = await BlockedPhone.findOne({ phone: input.phone }).lean();
  if (blocked)
    throw new CheckoutError(
      "দুঃখিত, এই নম্বর থেকে অর্ডার নেওয়া যাচ্ছে না। প্রয়োজনে আমাদের সাথে যোগাযোগ করুন।",
    );

  const settings = await getSettings();
  const channel = input.paymentMethod === "bkash" ? settings.bkash : settings.nagad;
  if (!channel.enabled || !channel.number)
    throw new CheckoutError("এই পেমেন্ট মাধ্যমটি এখন বন্ধ আছে। অন্যটি ব্যবহার করুন।");

  const { items, codAllowed } = await priceItems(input.items);
  const coupon = await findCoupon(input.couponCode);
  const totals = calcTotals(
    items,
    coupon,
    input.area,
    {
      insideDhaka: settings.deliveryChargeInsideDhaka,
      outsideDhaka: settings.deliveryChargeOutsideDhaka,
    },
    codAllowed,
  );
  if (coupon && totals.discount === 0)
    throw new CheckoutError(`এই কুপনের জন্য ন্যূনতম অর্ডার ${coupon.minOrder} টাকা।`);

  const session = await mongoose.startSession();
  try {
    let created: OrderDoc | null = null;
    await session.withTransaction(async () => {
      // 1) Atomically reserve stock — the last piece can never sell twice.
      for (const item of items) {
        const res = await Product.updateOne(
          {
            _id: item.product,
            variants: { $elemMatch: { sku: item.sku, stock: { $gte: item.quantity } } },
          },
          {
            $inc: { "variants.$.stock": -item.quantity, totalStock: -item.quantity },
          },
          { session },
        );
        if (res.modifiedCount !== 1)
          throw new CheckoutError(`${item.name} (${item.color}) — স্টক শেষ হয়ে গেছে।`);
      }

      // 2) Count coupon use (with limit guard) inside the same transaction.
      if (input.couponCode && coupon) {
        const res = await Coupon.updateOne(
          {
            code: input.couponCode,
            isActive: true,
            $or: [
              { usageLimit: { $exists: false } },
              { usageLimit: null },
              { $expr: { $lt: ["$usedCount", "$usageLimit"] } },
            ],
          },
          { $inc: { usedCount: 1 } },
          { session },
        );
        if (res.modifiedCount !== 1)
          throw new CheckoutError("কুপনটির ব্যবহার সীমা শেষ।");
      }

      // 3) Insert the order (unique TrxID + idempotency enforced by indexes).
      const [doc] = await Order.create(
        [
          {
            orderNumber: generateOrderNumber(),
            customer: { name: input.name, phone: input.phone },
            address: input.address,
            area: input.area,
            items,
            subtotal: totals.subtotal,
            discount: totals.discount,
            couponCode: input.couponCode || undefined,
            deliveryCharge: totals.deliveryCharge,
            advanceAmount: totals.advanceAmount,
            codAmount: totals.codAmount,
            payment: {
              method: input.paymentMethod,
              accountNumberPaidTo: channel.number,
              senderNumber: input.senderNumber,
              trxId: input.trxId,
              trxIdActive: true,
              status: "pending",
            },
            status: "payment_review",
            statusHistory: [{ status: "payment_review", at: new Date() }],
            idempotencyKey: input.idempotencyKey,
          },
        ],
        { session },
      );
      created = doc.toObject();
    });
    if (!created) throw new CheckoutError("অর্ডার তৈরি করা যায়নি। আবার চেষ্টা করুন।");
    const ord = created as OrderDoc;
    return {
      orderNumber: ord.orderNumber,
      codAmount: ord.codAmount,
      advanceAmount: ord.advanceAmount,
      deliveryCharge: ord.deliveryCharge,
    };
  } catch (err: unknown) {
    throw await mapMongoError(err, input);
  } finally {
    await session.endSession();
  }
}

async function mapMongoError(err: unknown, input: CheckoutInput): Promise<Error> {
  if (err instanceof CheckoutError) return err;
  const e = err as { code?: number; message?: string };
  if (e?.code === 11000) {
    const msg = e.message ?? "";
    if (msg.includes("payment.trxId"))
      return new CheckoutError(
        "এই Transaction ID দিয়ে ইতিমধ্যে একটি অর্ডার করা হয়েছে। TrxID আবার দেখে নিন।",
      );
    if (msg.includes("idempotencyKey")) {
      // The retry raced the first request — return the already-created order.
      const existing = await Order.findOne({ idempotencyKey: input.idempotencyKey }).lean();
      if (existing) {
        return new IdempotentReplay(existing.orderNumber, existing.codAmount, existing.deliveryCharge);
      }
    }
    if (msg.includes("orderNumber"))
      return new CheckoutError("একটু সমস্যা হয়েছে, আবার চেষ্টা করুন।");
  }
  return err instanceof Error ? err : new Error(String(err));
}

/** Thrown when a duplicate submit raced us — carries the original order. */
export class IdempotentReplay extends Error {
  constructor(
    public orderNumber: string,
    public codAmount: number,
    public deliveryCharge: number,
  ) {
    super("replay");
  }
}
