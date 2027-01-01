"use server";
// Customer-facing server actions: register, change password, wishlist, review.

import { revalidatePath } from "next/cache";
import { auth } from "@/auth";
import { checkRateLimit } from "@/services/rateLimit";
import {
  registerSchema,
  changePasswordSchema,
  requestResetSchema,
  resetPasswordSchema,
  reviewSchema,
} from "@/validators/account";
import {
  AccountError,
  changePassword,
  registerCustomer,
  toggleWishlist,
} from "@/services/account";
import {
  requestPasswordReset,
  resetPassword,
  ResetError,
} from "@/services/passwordReset";
import { ReviewError, submitReview } from "@/services/reviews";

type Result = { ok: true } | { ok: false; error: string };
const GENERIC = "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";

function toResult(err: unknown): Result {
  if (
    err instanceof AccountError ||
    err instanceof ReviewError ||
    err instanceof ResetError
  )
    return { ok: false, error: err.message };
  const e = err as { issues?: { message?: string }[] };
  if (Array.isArray(e?.issues))
    return { ok: false, error: e.issues[0]?.message ?? GENERIC };
  console.error("account action failed:", (err as Error).message);
  return { ok: false, error: GENERIC };
}

export async function registerAction(input: unknown): Promise<Result> {
  try {
    const data = registerSchema.parse(input);
    const allowed = await checkRateLimit("register", data.phone, 5, 3600);
    if (!allowed)
      return { ok: false, error: "অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
    await registerCustomer(data);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

// Always returns ok — the same message whether or not the email exists.
export async function requestResetAction(input: unknown): Promise<Result> {
  try {
    const data = requestResetSchema.parse(input);
    await requestPasswordReset(data.email);
    return { ok: true };
  } catch (err) {
    const e = err as { issues?: { message?: string }[] };
    if (Array.isArray(e?.issues))
      return { ok: false, error: e.issues[0]?.message ?? GENERIC };
    console.error("request reset failed:", (err as Error).message);
    return { ok: true }; // still no information leak
  }
}

export async function resetPasswordAction(input: unknown): Promise<Result> {
  try {
    const data = resetPasswordSchema.parse(input);
    await resetPassword(data.email, data.code, data.newPassword);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function changePasswordAction(input: unknown): Promise<Result> {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return { ok: false, error: "আগে লগইন করুন।" };
    await changePassword(session.user.id, changePasswordSchema.parse(input));
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function toggleWishlistAction(
  productId: unknown,
): Promise<{ ok: true; saved: boolean } | { ok: false; error: string }> {
  try {
    const session = await auth();
    if (!session?.user?.id)
      return { ok: false, error: "পছন্দের তালিকায় রাখতে আগে লগইন করুন।" };
    if (typeof productId !== "string" || !/^[a-f0-9]{24}$/i.test(productId))
      return { ok: false, error: GENERIC };
    const saved = await toggleWishlist(session.user.id, productId);
    revalidatePath("/account");
    return { ok: true, saved };
  } catch (err) {
    const r = toResult(err);
    return r.ok ? { ok: false, error: GENERIC } : r;
  }
}

export async function submitReviewAction(input: unknown): Promise<Result> {
  try {
    const data = reviewSchema.parse(input);
    const allowed = await checkRateLimit("review", data.phone, 5, 3600);
    if (!allowed)
      return { ok: false, error: "অনেকবার চেষ্টা হয়েছে — কিছুক্ষণ পরে আবার চেষ্টা করুন।" };
    await submitReview(data);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}
