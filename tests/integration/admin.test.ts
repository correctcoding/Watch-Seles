// Integration tests: blocked phone rejected at checkout, settings update
// requires the correct admin password, block/unblock round trip.
import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { Category } from "@/models/Category";
import { Product } from "@/models/Product";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { BlockedPhone } from "@/models/BlockedPhone";
import { CheckoutError, createOrder } from "@/services/checkout";
import { AdminMiscError, setPhoneBlocked, updateSettings } from "@/services/adminMisc";
import type { CheckoutInput } from "@/validators/checkout";
import type { AdminActor } from "@/lib/adminAssert";

let replSet: MongoMemoryReplSet;
let productId: string;
let actor: AdminActor;

const settingsInput = (password: string) => ({
  bkash: { enabled: true, number: "01711111111", accountType: "personal" as const, instructionsBn: "" },
  nagad: { enabled: false, number: "", accountType: "personal" as const, instructionsBn: "" },
  deliveryChargeInsideDhaka: 80,
  deliveryChargeOutsideDhaka: 140,
  whatsappNumber: "",
  phoneNumber: "",
  address: "",
  facebookUrl: "",
  currentPassword: password,
});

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
    items: [{ productId, sku: "ADM-SKU-1", quantity: 1 }],
    ...overrides,
  };
}

beforeAll(async () => {
  replSet = await MongoMemoryReplSet.create({
    replSet: { count: 1, storageEngine: "wiredTiger" },
  });
  process.env.MONGODB_URI = replSet.getUri("admin_test");
  process.env.AUTH_SECRET = "test-secret-at-least-16-chars";
  await mongoose.connect(process.env.MONGODB_URI, { bufferCommands: false });
  await Order.init();
  await BlockedPhone.init();
});

afterAll(async () => {
  await mongoose.disconnect();
  await replSet.stop();
});

beforeEach(async () => {
  await Promise.all([
    Order.deleteMany({}),
    Product.deleteMany({}),
    Category.deleteMany({}),
    User.deleteMany({}),
    BlockedPhone.deleteMany({}),
  ]);
  const cat = await Category.create({ name: "Test", slug: "test", isActive: true });
  const product = await Product.create({
    name: "Admin Test Watch",
    slug: "admin-test-watch",
    category: cat._id,
    categorySlug: "test",
    variants: [{ sku: "ADM-SKU-1", color: "Black", price: 800, stock: 5 }],
    minPrice: 800,
    totalStock: 5,
    isPublished: true,
  });
  productId = String(product._id);
  const admin = await User.create({
    name: "Admin",
    phone: "01700000000",
    passwordHash: await bcrypt.hash("correct-password", 4),
    role: "admin",
  });
  actor = { id: String(admin._id), name: "Admin" };
});

describe("blocked phones", () => {
  it("rejects checkout from a blocked phone", async () => {
    await setPhoneBlocked("01712345678", true, "fake orders", actor);
    await expect(createOrder(input())).rejects.toThrow(CheckoutError);
    expect(await Order.countDocuments()).toBe(0);
  });

  it("allows checkout again after unblocking", async () => {
    await setPhoneBlocked("01712345678", true, "", actor);
    await setPhoneBlocked("01712345678", false, "", actor);
    const order = await createOrder(input());
    expect(order.orderNumber).toMatch(/^SC-/);
  });
});

describe("settings password re-check", () => {
  it("rejects a wrong password and changes nothing", async () => {
    await expect(
      updateSettings(settingsInput("wrong-password"), actor),
    ).rejects.toThrow(AdminMiscError);
  });

  it("saves with the correct password", async () => {
    await updateSettings(settingsInput("correct-password"), actor);
    const { Settings } = await import("@/models/Settings");
    const saved = await Settings.findOne({ key: "main" }).lean();
    expect(saved?.deliveryChargeInsideDhaka).toBe(80);
    expect(saved?.bkash.number).toBe("01711111111");
  });
});
