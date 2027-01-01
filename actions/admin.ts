"use server";
// Admin server actions (orders, coupons, categories, customers, settings).
// EVERY action re-checks the admin role on the server.

import { revalidatePath } from "next/cache";
import { requireAdminAction, NotAdminError } from "@/lib/adminGuard";
import {
  statusChangeSchema,
  courierSchema,
  adminNoteSchema,
  couponSchema,
  categorySchema,
  blockPhoneSchema,
  settingsSchema,
} from "@/validators/admin";
import { changeOrderStatus, OrderAdminError } from "@/services/orderAdmin";
import { Order } from "@/models/Order";
import { connectDb } from "@/lib/db";
import {
  AdminMiscError,
  deleteCoupon,
  setPhoneBlocked,
  updateSettings,
  upsertCategory,
  upsertCoupon,
} from "@/services/adminMisc";
import { AccountError, setTempPassword } from "@/services/account";
import { setReviewHidden } from "@/services/reviews";
import { bdPhoneSchema } from "@/validators/common";
import { AuditLog } from "@/models/AuditLog";
import { Types } from "mongoose";

type Result = { ok: true } | { ok: false; error: string };

const GENERIC = "কিছু একটা সমস্যা হয়েছে। আবার চেষ্টা করুন।";
const NO_ACCESS = "আপনার অ্যাডমিন অনুমতি নেই।";

function toResult(err: unknown): Result {
  if (err instanceof NotAdminError) return { ok: false, error: NO_ACCESS };
  if (
    err instanceof OrderAdminError ||
    err instanceof AdminMiscError ||
    err instanceof AccountError
  )
    return { ok: false, error: err.message };
  const e = err as { issues?: { message?: string }[] };
  if (Array.isArray(e?.issues))
    return { ok: false, error: e.issues[0]?.message ?? GENERIC };
  console.error("admin action failed:", (err as Error).message);
  return { ok: false, error: GENERIC };
}

export async function changeOrderStatusAction(input: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    const data = statusChangeSchema.parse(input);
    await changeOrderStatus(data.orderId, data.to, actor, {
      note: data.note,
      advanceOutcome: data.advanceOutcome,
    });
    revalidatePath("/admin/orders");
    revalidatePath(`/admin/orders/${data.orderId}`);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function setCourierAction(input: unknown): Promise<Result> {
  try {
    await requireAdminAction();
    const data = courierSchema.parse(input);
    await connectDb();
    await Order.updateOne(
      { _id: data.orderId },
      { $set: { courierName: data.courierName, trackingCode: data.trackingCode } },
    );
    revalidatePath(`/admin/orders/${data.orderId}`);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function setAdminNoteAction(input: unknown): Promise<Result> {
  try {
    await requireAdminAction();
    const data = adminNoteSchema.parse(input);
    await connectDb();
    await Order.updateOne({ _id: data.orderId }, { $set: { adminNote: data.adminNote } });
    revalidatePath(`/admin/orders/${data.orderId}`);
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function upsertCouponAction(input: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    await upsertCoupon(couponSchema.parse(input), actor);
    revalidatePath("/admin/coupons");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function deleteCouponAction(code: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    if (typeof code !== "string" || !/^[A-Z0-9-]{3,30}$/.test(code))
      return { ok: false, error: GENERIC };
    await deleteCoupon(code, actor);
    revalidatePath("/admin/coupons");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function upsertCategoryAction(input: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    await upsertCategory(categorySchema.parse(input), actor);
    revalidatePath("/admin/categories");
    revalidatePath("/shop");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function setPhoneBlockedAction(
  input: unknown,
  blocked: boolean,
): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    const data = blockPhoneSchema.parse(input);
    await setPhoneBlocked(data.phone, blocked, data.reason, actor);
    revalidatePath("/admin/customers");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function setTempPasswordAction(
  phone: unknown,
): Promise<{ ok: true; tempPassword: string } | { ok: false; error: string }> {
  try {
    const actor = await requireAdminAction();
    const parsed = bdPhoneSchema.parse(phone);
    const tempPassword = await setTempPassword(parsed, actor);
    return { ok: true, tempPassword };
  } catch (err) {
    const r = toResult(err);
    return r.ok ? { ok: false, error: GENERIC } : r;
  }
}

export async function setReviewHiddenAction(
  reviewId: unknown,
  hidden: boolean,
): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    if (typeof reviewId !== "string" || !/^[a-f0-9]{24}$/i.test(reviewId))
      return { ok: false, error: GENERIC };
    await setReviewHidden(reviewId, hidden);
    await AuditLog.create({
      actor: new Types.ObjectId(actor.id),
      actorName: actor.name,
      action: hidden ? "review.hide" : "review.show",
      targetType: "Review",
      targetId: reviewId,
    });
    revalidatePath("/admin/reviews");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}

export async function updateSettingsAction(input: unknown): Promise<Result> {
  try {
    const actor = await requireAdminAction();
    await updateSettings(settingsSchema.parse(input), actor);
    revalidatePath("/admin/settings");
    revalidatePath("/checkout");
    revalidatePath("/");
    return { ok: true };
  } catch (err) {
    return toResult(err);
  }
}
