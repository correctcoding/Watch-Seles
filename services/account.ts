// Customer account rules: register, change password, wishlist, my orders.
// Registration ALWAYS creates role "user" — role never comes from the browser.
import bcrypt from "bcryptjs";
import { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { Order } from "@/models/Order";
import { Wishlist } from "@/models/Wishlist";
import type { RegisterInput, ChangePasswordInput } from "@/validators/account";

export class AccountError extends Error {}

const BCRYPT_ROUNDS = 12;

export async function registerCustomer(input: RegisterInput): Promise<void> {
  await connectDb();
  const email = input.email.toLowerCase();
  const [phoneTaken, emailTaken] = await Promise.all([
    User.findOne({ phone: input.phone }).lean(),
    User.findOne({ email }).lean(),
  ]);
  if (phoneTaken)
    throw new AccountError("এই ফোন নম্বরে আগে থেকেই অ্যাকাউন্ট আছে — লগইন করুন।");
  if (emailTaken)
    throw new AccountError("এই ইমেইলে আগে থেকেই অ্যাকাউন্ট আছে — লগইন করুন।");
  await User.create({
    name: input.name,
    email,
    phone: input.phone,
    passwordHash: await bcrypt.hash(input.password, BCRYPT_ROUNDS),
    role: "user", // hard-coded on the server — NEVER taken from the client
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
