// Admin: coupons, categories, customers (block phone), settings update.
// Payment-number changes re-verify the admin password and are audited.
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { Coupon, type CouponDoc } from "@/models/Coupon";
import { Category, type CategoryDoc } from "@/models/Category";
import { Order } from "@/models/Order";
import { User } from "@/models/User";
import { Settings, type SettingsDoc } from "@/models/Settings";
import { BlockedPhone } from "@/models/BlockedPhone";
import { AuditLog } from "@/models/AuditLog";
import type { AdminActor } from "@/lib/adminAssert";
import type { z } from "zod";
import type { couponSchema, categorySchema, settingsSchema } from "@/validators/admin";

export class AdminMiscError extends Error {}

async function audit(
  actor: AdminActor,
  action: string,
  targetType: string,
  targetId: string,
  before?: unknown,
  after?: unknown,
): Promise<void> {
  await AuditLog.create({
    actor: new Types.ObjectId(actor.id),
    actorName: actor.name,
    action,
    targetType,
    targetId,
    before,
    after,
  });
}

// ---------- Coupons ----------
export async function listCoupons(): Promise<CouponDoc[]> {
  await connectDb();
  return Coupon.find().sort({ createdAt: -1 }).lean<CouponDoc[]>();
}

export async function upsertCoupon(
  input: z.infer<typeof couponSchema>,
  actor: AdminActor,
): Promise<void> {
  await connectDb();
  await Coupon.findOneAndUpdate(
    { code: input.code },
    {
      $set: {
        type: input.type,
        value: input.value,
        minOrder: input.minOrder,
        expiresAt: input.expiresAt ? new Date(`${input.expiresAt}T23:59:59+06:00`) : undefined,
        usageLimit: input.usageLimit || undefined,
        isActive: input.isActive,
      },
    },
    { upsert: true },
  );
  await audit(actor, "coupon.upsert", "Coupon", input.code, undefined, input);
}

export async function deleteCoupon(code: string, actor: AdminActor): Promise<void> {
  await connectDb();
  await Coupon.deleteOne({ code });
  await audit(actor, "coupon.delete", "Coupon", code);
}

// ---------- Categories ----------
export async function listAllCategories(): Promise<CategoryDoc[]> {
  await connectDb();
  return Category.find().sort({ sortOrder: 1 }).lean<CategoryDoc[]>();
}

export async function upsertCategory(
  input: z.infer<typeof categorySchema>,
  actor: AdminActor,
): Promise<void> {
  await connectDb();
  await Category.findOneAndUpdate(
    { slug: input.slug },
    {
      $set: {
        name: input.name,
        nameBn: input.nameBn,
        sortOrder: input.sortOrder,
        isActive: input.isActive,
      },
    },
    { upsert: true },
  );
  await audit(actor, "category.upsert", "Category", input.slug, undefined, input);
}

// ---------- Customers ----------
export interface CustomerRow {
  phone: string;
  name: string;
  orderCount: number;
  totalSpent: number;
  lastOrderAt: string;
  isBlocked: boolean;
}

export async function listCustomers(): Promise<CustomerRow[]> {
  await connectDb();
  const grouped = await Order.aggregate<{
    _id: string;
    name: string;
    orderCount: number;
    totalSpent: number;
    lastOrderAt: Date;
  }>([
    { $match: { status: { $nin: ["cancelled", "rejected"] } } },
    {
      $group: {
        _id: "$customer.phone",
        name: { $last: "$customer.name" },
        orderCount: { $sum: 1 },
        totalSpent: { $sum: { $subtract: ["$subtotal", "$discount"] } },
        lastOrderAt: { $max: "$createdAt" },
      },
    },
    { $sort: { lastOrderAt: -1 } },
    { $limit: 500 },
  ]);
  const blocked = new Set(
    (await BlockedPhone.find().select("phone").lean()).map((b) => b.phone),
  );
  return grouped.map((g) => ({
    phone: g._id,
    name: g.name,
    orderCount: g.orderCount,
    totalSpent: g.totalSpent,
    lastOrderAt: g.lastOrderAt.toISOString(),
    isBlocked: blocked.has(g._id),
  }));
}

export async function setPhoneBlocked(
  phone: string,
  blocked: boolean,
  reason: string,
  actor: AdminActor,
): Promise<void> {
  await connectDb();
  if (blocked) {
    await BlockedPhone.updateOne(
      { phone },
      { $set: { reason, blockedByName: actor.name } },
      { upsert: true },
    );
  } else {
    await BlockedPhone.deleteOne({ phone });
  }
  await audit(actor, blocked ? "customer.block" : "customer.unblock", "Phone", phone, undefined, { reason });
}

// ---------- Settings ----------
export async function updateSettings(
  input: z.infer<typeof settingsSchema>,
  actor: AdminActor,
): Promise<void> {
  await connectDb();

  // Re-verify the admin password before any settings change.
  const admin = await User.findById(actor.id).lean();
  if (!admin || admin.role !== "admin")
    throw new AdminMiscError("অ্যাডমিন অ্যাকাউন্ট পাওয়া যায়নি।");
  const ok = await bcrypt.compare(input.currentPassword, admin.passwordHash);
  if (!ok) throw new AdminMiscError("পাসওয়ার্ড ভুল — সেটিংস বদলানো হয়নি।");

  const before = await Settings.findOne({ key: "main" }).lean<SettingsDoc>();
  await Settings.updateOne(
    { key: "main" },
    {
      $set: {
        bkash: input.bkash,
        nagad: input.nagad,
        deliveryChargeInsideDhaka: input.deliveryChargeInsideDhaka,
        deliveryChargeOutsideDhaka: input.deliveryChargeOutsideDhaka,
        whatsappNumber: input.whatsappNumber,
        phoneNumber: input.phoneNumber,
        address: input.address,
        facebookUrl: input.facebookUrl,
      },
    },
    { upsert: true },
  );
  await audit(actor, "settings.update", "Settings", "main",
    before ? { bkash: before.bkash, nagad: before.nagad,
      charges: [before.deliveryChargeInsideDhaka, before.deliveryChargeOutsideDhaka] } : undefined,
    { bkash: input.bkash, nagad: input.nagad,
      charges: [input.deliveryChargeInsideDhaka, input.deliveryChargeOutsideDhaka] });
}
