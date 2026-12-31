// Integration tests against a REAL MongoDB replica set (transactions on):
// stock race, duplicate TrxID, double submit, status flow with stock restore.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { CheckoutError, createOrder } from "@/services/checkout";
import { changeOrderStatus, OrderAdminError } from "@/services/orderAdmin";
import type { CheckoutInput } from "@/validators/checkout";

let replSet: MongoMemoryReplSet;
let productId: string;

function input(overrides: Partial<CheckoutInput> = {}): CheckoutInput {
  return {
    name: "Test Customer",
    phone: "01712345678",
    address: "House 1, Road 2, Dhanmondi, Dhaka",
    area: "inside_dhaka",
    couponCode: "",
    paymentMethod: "bkash",
    senderNumber: "01712345678",
    trxId: `TRX${Math.random().toString(36).slice(2, 10).toUpperCase()}`,
    idempotencyKey: crypto.randomUUID(),
    items: [{ productId, sku: "TEST-SKU-1", quantity: 1 }],
    ...overrides,
  };
}

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  process.env.MONGODB_URI = replSet.getUri("checkout_test");
  process.env.AUTH_SECRET = "test-secret-at-least-16-chars";
  await mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  await Order.init(); // build unique + partial indexes before tests
  await Product.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});
  await Category.deleteMany({});
  const cat = await Category.create({ name: "Test", slug: "test", isActive: true });
  const product = await Product.create({
    name: "Test Watch",
    slug: "test-watch",
    category: cat._id,
    categorySlug: "test",
    variants: [{ sku: "TEST-SKU-1", color: "Black", price: 800, stock: 1 }],
    minPrice: 800,
    totalStock: 1,
    isPublished: true,
    isArchived: false,
  });
  productId = String(product._id);
});

describe("checkout transaction", () => {
  it("two buyers race for the last item — exactly one wins", async () => {
    const [a, b] = await Promise.allSettled([createOrder(input()), createOrder(input())]);
    const results = [a, b];
    const wins = results.filter((r) => r.status === "fulfilled");
    const losses = results.filter((r) => r.status === "rejected");
    expect(wins).toHaveLength(1);
    expect(losses).toHaveLength(1);
    const product = await Product.findById(productId).lean();
    expect(product?.variants[0].stock).toBe(0);
    expect(await Order.countDocuments()).toBe(1);
  });

  it("rejects a duplicate Transaction ID", async () => {
    const first = input();
    await createOrder(first);
    // restock so stock is not the reason for failure
    await Product.updateOne({ _id: productId }, { $set: { "variants.0.stock": 5 } });
    await expect(createOrder(input({ trxId: first.trxId }))).rejects.toThrow(/Transaction ID/);
  });

  it("double submit with the same idempotency key creates ONE order", async () => {
    const data = input();
    const one = await createOrder(data);
    const two = await createOrder(data);
    expect(two.orderNumber).toBe(one.orderNumber);
    expect(await Order.countDocuments()).toBe(1);
    const product = await Product.findById(productId).lean();
    expect(product?.variants[0].stock).toBe(0); // reduced once only
  });

  it("non-COD product: full amount must be paid in advance", async () => {
    await Product.updateOne({ _id: productId }, { $set: { codAvailable: false } });
    const placed = await createOrder(input());
    expect(placed.codAmount).toBe(0);
    expect(placed.advanceAmount).toBe(800 + 70); // price + inside-Dhaka charge
    const doc = await Order.findOne({ orderNumber: placed.orderNumber }).lean();
    expect(doc?.advanceAmount).toBe(870);
    expect(doc?.codAmount).toBe(0);
  });

  it("COD product keeps advance = delivery charge only", async () => {
    const placed = await createOrder(input());
    expect(placed.advanceAmount).toBe(70);
    expect(placed.codAmount).toBe(800);
  });

  it("insufficient stock fails before any write", async () => {
    await expect(
      createOrder(input({ items: [{ productId, sku: "TEST-SKU-1", quantity: 3 }] })),
    ).rejects.toThrow(CheckoutError);
    expect(await Order.countDocuments()).toBe(0);
  });
});

describe("order status flow", () => {
  const actor = { id: null, name: "test-admin" };

  it("verify → confirm, cancel restores stock ONCE and releases TrxID", async () => {
    const data = input();
    const placed = await createOrder(data);
    const order = await Order.findOne({ orderNumber: placed.orderNumber });
    expect(order?.status).toBe("payment_review");

    await changeOrderStatus(String(order!._id), "confirmed", actor);
    const confirmed = await Order.findById(order!._id).lean();
    expect(confirmed?.payment.status).toBe("verified");

    await changeOrderStatus(String(order!._id), "cancelled", actor, { advanceOutcome: "refunded" });
    const cancelled = await Order.findById(order!._id).lean();
    expect(cancelled?.status).toBe("cancelled");
    expect(cancelled?.stockRestored).toBe(true);
    expect(cancelled?.payment.trxIdActive).toBe(false);
    expect(cancelled?.payment.advanceOutcome).toBe("refunded");

    const product = await Product.findById(productId).lean();
    expect(product?.variants[0].stock).toBe(1); // restored exactly once

    // released TrxID can be used by a NEW order
    const again = await createOrder(input({ trxId: data.trxId }));
    expect(again.orderNumber).not.toBe(placed.orderNumber);
  });

  it("blocks illegal transitions", async () => {
    const placed = await createOrder(input());
    const order = await Order.findOne({ orderNumber: placed.orderNumber });
    await expect(
      changeOrderStatus(String(order!._id), "delivered", actor),
    ).rejects.toThrow(OrderAdminError);
  });
});
