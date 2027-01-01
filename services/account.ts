// Customer account rules: register, change password, wishlist, my orders,
// admin temp-password reset.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Wishlist } from "@/models/Wishlist";
import { AuditLog } from "@/models/AuditLog";
import type { AdminActor } from "@/lib/adminAssert";
import type { RegisterInput, ChangePasswordInput } from "@/validators/account";

export class AccountError extends Error {}

const BCRYPT_ROUNDS = 12;

export async function registerCustomer(input: RegisterInput): Promise<void> {
  await connectDb();
  const existing = await User.findOne({ phone: input.phone }).lean();
  if (existing)
    throw new AccountError(
      "এই ফোন নম্বরে আগে থেকেই অ্যাকাউন্ট আছে — লগইন করুন।",
    );
  await User.create({
    name: input.name,
    phone: input.phone,
    passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
    role: "customer",
  });
}

export async function changePassword(
  userId: string,
  input: ChangePasswordInput,
): Promise<void> {
  await connectDb();
  const user = await User.findById(userId);
  if (!user) throw new AccountError("অ্যাকাউন্ট পাওয়া যায়নি।");
  const ok = await bcrypt.compare(input.currentPassword, user.passwordHash);
  if (!ok) throw new AccountError("বর্তমান পাসওয়ার্ড ভুল।");
  user.passwordHash = await bcrypt.hash(input.newPassword, BCRYPT_ROUNDS);
  user.mustChangePassword = false;
  await user.save();
}

/** Orders that belong to this user's phone number (latest first). */
export async function getMyOrders(userId: string) {
  await connectDb();
  const user = await User.findById(userId).lean();
  if (!user) return [];
  const orders = await Order.find({ "customer.phone": user.phone })
    .sort({ createdAt: -1 })
    .limit(50)
    .select("orderNumber status subtotal discount deliveryCharge codAmount advanceAmount createdAt")
    .lean();
  return orders.map((o) => ({
    orderNumber: o.orderNumber,
    status: o.status,
    total: o.subtotal - o.discount + o.deliveryCharge,
    codAmount: o.codAmount,
    createdAt: o.createdAt.toISOString(),
  }));
}

/** Toggle a product in the wishlist. Returns true when now saved. */
export async function toggleWishlist(
  userId: string,
  productId: string,
): Promise<boolean> {
  await connectDb();
  const uid = new Types.ObjectId(userId);
  const pid = new Types.ObjectId(productId);
  const existing = await Wishlist.findOne({ user: uid, products: pid }).lean();
  if (existing) {
    await Wishlist.updateOne({ user: uid }, { $pull: { products: pid } });
    return false;
  }
  await Wishlist.updateOne(
    { user: uid },
    { $addToSet: { products: pid } },
    { upsert: true },
  );
  return true;
}

export async function getWishlistIds(userId: string): Promise<string[]> {
  await connectDb();
  const doc = await Wishlist.findOne({ user: new Types.ObjectId(userId) }).lean();
  return (doc?.products ?? []).map(String);
}

/**
 * Admin resets a customer's password to a random temp password (shown to
 * the admin ONCE, never stored in plain text). The customer is forced to
 * change it after login. Audited.
 */
export async function setTempPassword(
  phone: string,
  actor: AdminActor,
): Promise<string> {
  await connectDb();
  const user = await User.findOne({ phone });
  if (!user) throw new AccountError("এই ফোন নম্বরে কোনো অ্যাকাউন্ট নেই।");
  if (user.role === "admin" && String(user._id) !== actor.id)
    throw new AccountError("অন্য অ্যাডমিনের পাসওয়ার্ড এভাবে বদলানো যায় না।");

  const temp = `SC-${crypto.randomBytes(4).toString("hex")}`; // e.g. SC-9f2a61bc
  user.passwordHash = await bcrypt.hash(temp, BCRYPT_ROUNDS);
  user.mustChangePassword = true;
  await user.save();

  await AuditLog.create({
    actor: new Types.ObjectId(actor.id),
    actorName: actor.name,
    action: "user.temp-password",
    targetType: "User",
    targetId: phone,
  });
  return temp;
}
