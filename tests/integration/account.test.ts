// Integration tests: duplicate registration, review honesty rules
// (delivered-only, right product, no double review), temp password flow.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose, { Types } from "mongoose";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import {
  AccountError,
  changePassword,
  registerCustomer,
  setTempPassword,
} from "@/services/account";
import { ReviewError, submitReview } from "@/services/reviews";

let replSet: MongoMemoryReplSet;
const productId = new Types.ObjectId();

function orderDoc(status: "shipped" | "delivered") {
  return {
    orderNumber: "SC-TEST-0001",
    customer: { name: "Review Buyer", phone: "01712345678" },
    address: "House 1, Road 2, Dhaka",
    area: "inside_dhaka" as const,
    items: [
      {
        product: productId,
        name: "Watch",
        sku: "SKU-1",
        color: "Black",
        unitPrice: 800,
        quantity: 1,
        image: "",
      },
    ],
    subtotal: 800,
    discount: 0,
    deliveryCharge: 70,
    advanceAmount: 70,
    codAmount: 800,
    payment: {
      method: "bkash" as const,
      accountNumberPaidTo: "01700000001",
      senderNumber: "01712345678",
      trxId: "TRXREVIEW1",
    },
    status,
    statusHistory: [],
    idempotencyKey: crypto.randomUUID(),
  };
}

const review = (overrides = {}) => ({
  productId: String(productId),
  orderNumber: "SC-TEST-0001",
  phone: "01712345678",
  rating: 5,
  text: "চমৎকার ঘড়ি, দারুণ প্যাকেজিং।",
  ...overrides,
});

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  process.env.MONGODB_URI = replSet.getUri("account_test");
  process.env.AUTH_SECRET = "test-secret-at-least-16-chars";
  await mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  await Review.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

beforeEach(async () => {
  await Promise.all([
    User.deleteMany({}),
    Order.deleteMany({}),
    Review.deleteMany({}),
  ]);
});

describe("registration", () => {
  it("rejects a duplicate phone", async () => {
    await registerCustomer({ name: "A", phone: "01811111111", password: "password123" });
    await expect(
      registerCustomer({ name: "B", phone: "01811111111", password: "password456" }),
    ).rejects.toThrow(AccountError);
  });
});

describe("review honesty rules", () => {
  it("rejects a review when the order is not delivered", async () => {
    await Order.create(orderDoc("shipped"));
    await expect(submitReview(review())).rejects.toThrow(ReviewError);
  });

  it("accepts a review for a delivered order, once only", async () => {
    await Order.create(orderDoc("delivered"));
    await submitReview(review());
    expect(await Review.countDocuments()).toBe(1);
    await expect(submitReview(review())).rejects.toThrow(ReviewError);
  });

  it("rejects when the product was not in the order", async () => {
    await Order.create(orderDoc("delivered"));
    await expect(
      submitReview(review({ productId: String(new Types.ObjectId()) })),
    ).rejects.toThrow(ReviewError);
  });

  it("rejects a wrong phone for the order", async () => {
    await Order.create(orderDoc("delivered"));
    await expect(
      submitReview(review({ phone: "01999999999" })),
    ).rejects.toThrow(ReviewError);
  });
});

describe("temp password", () => {
  it("sets a temp password that works and forces a change", async () => {
    await registerCustomer({ name: "C", phone: "01822222222", password: "password123" });
    const temp = await setTempPassword("01822222222", {
      id: String(new Types.ObjectId()),
      name: "Admin",
    });
    const user = await User.findOne({ phone: "01822222222" }).lean();
    expect(user?.mustChangePassword).toBe(true);
    expect(await bcrypt.compare(temp, user!.passwordHash)).toBe(true);

    // customer changes it afterwards
    await changePassword(String(user!._id), {
      currentPassword: temp,
      newPassword: "brand-new-pass-1",
    });
    const after = await User.findOne({ phone: "01822222222" }).lean();
    expect(after?.mustChangePassword).toBe(false);
  });
});
