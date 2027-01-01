// Integration tests: duplicate registration, review honesty rules
// (delivered-only, right product, no double review), password reset flow.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose, { Types } from "mongoose";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Review } from "@/models/Review";
import { PasswordReset } from "@/models/PasswordReset";
import { AccountError, registerCustomer } from "@/services/account";
import {
  requestPasswordReset,
  resetPassword,
  ResetError,
} from "@/services/passwordReset";
import { ReviewError, submitReview } from "@/services/reviews";
import { sendPasswordResetEmail } from "@/services/mailer";

// Capture the emailed code instead of talking to Gmail.
vi.mock("@/services/mailer", () => ({
  sendPasswordResetEmail: vi.fn().mockResolvedValue(undefined),
}));
const mailMock = vi.mocked(sendPasswordResetEmail);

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

function reg(name: string, email: string, phone: string, password = "password123") {
  return registerCustomer({ name, email, phone, password, confirmPassword: password });
}

describe("registration", () => {
  it("rejects a duplicate phone", async () => {
    await reg("A", "a1@gmail.com", "01811111111");
    await expect(reg("B", "b1@gmail.com", "01811111111")).rejects.toThrow(AccountError);
  });

  it("rejects a duplicate email", async () => {
    await reg("A", "same@gmail.com", "01811111112");
    await expect(reg("B", "same@gmail.com", "01811111113")).rejects.toThrow(AccountError);
  });

  it("always creates role user", async () => {
    await reg("A", "roleuser@gmail.com", "01811111114");
    const u = await User.findOne({ email: "roleuser@gmail.com" }).lean();
    expect(u?.role).toBe("user");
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

describe("password reset", () => {
  const EMAIL = "reset.me@gmail.com";

  async function requestAndGetCode(): Promise<string> {
    mailMock.mockClear();
    await requestPasswordReset(EMAIL);
    expect(mailMock).toHaveBeenCalledTimes(1);
    return mailMock.mock.calls[0]![1];
  }

  beforeEach(async () => {
    await PasswordReset.deleteMany({});
    await mongoose.connection.db!.collection("ratelimits").deleteMany({});
    await reg("Reset Me", EMAIL, "01822222222", "old-password-1");
  });

  it("sends no email for an unknown address", async () => {
    mailMock.mockClear();
    await requestPasswordReset("nobody@gmail.com");
    expect(mailMock).not.toHaveBeenCalled();
    expect(await PasswordReset.countDocuments()).toBe(0);
  });

  it("stores only a hash of the 6-digit code", async () => {
    const code = await requestAndGetCode();
    expect(code).toMatch(/^\d{6}$/);
    const doc = await PasswordReset.findOne({ email: EMAIL }).lean();
    expect(doc?.codeHash).not.toContain(code);
    expect(await bcrypt.compare(code, doc!.codeHash)).toBe(true);
  });

  it("resets the password, logs out old sessions, and is single use", async () => {
    const code = await requestAndGetCode();
    const before = await User.findOne({ email: EMAIL }).lean();
    await resetPassword(EMAIL, code, "brand-new-pass-1");
    const after = await User.findOne({ email: EMAIL }).lean();
    expect(await bcrypt.compare("brand-new-pass-1", after!.passwordHash)).toBe(true);
    expect(after!.sessionVersion).toBe(before!.sessionVersion + 1);
    // the same code can never work twice
    await expect(resetPassword(EMAIL, code, "another-pass-1")).rejects.toThrow(ResetError);
  });

  it("rejects a wrong code and locks after 5 wrong tries", async () => {
    const code = await requestAndGetCode();
    const wrong = code === "111111" ? "222222" : "111111";
    for (let i = 0; i < 5; i += 1) {
      await expect(resetPassword(EMAIL, wrong, "new-pass-123")).rejects.toThrow(ResetError);
    }
    // even the RIGHT code is dead after 5 wrong tries
    await expect(resetPassword(EMAIL, code, "new-pass-123")).rejects.toThrow(ResetError);
  });

  it("rejects an expired code", async () => {
    const code = await requestAndGetCode();
    await PasswordReset.updateOne(
      { email: EMAIL },
      { $set: { expiresAt: new Date(Date.now() - 1000) } },
    );
    await expect(resetPassword(EMAIL, code, "new-pass-123")).rejects.toThrow(ResetError);
  });

  it("rate-limits code requests (3 per 15 minutes)", async () => {
    mailMock.mockClear();
    for (let i = 0; i < 5; i += 1) await requestPasswordReset(EMAIL);
    expect(mailMock).toHaveBeenCalledTimes(3);
  });
});
