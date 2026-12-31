// Admin-side order rules: status changes, payment verification, stock
// restore (at most once), TrxID release, audit logging.
import mongoose, { Types } from "mongoose";
import { connectDb } from "@/lib/db";
import { Order, type OrderDoc, type OrderStatus } from "@/models/Order";
import { Product } from "@/models/Product";
import { AuditLog } from "@/models/AuditLog";
import {
  canTransition,
  shouldReleaseTrxId,
  shouldRestoreStock,
} from "./orderStatus";

export class OrderAdminError extends Error {}

export interface Actor {
  id: string | null;
  name: string;
}

interface ChangeStatusOptions {
  note?: string;
  advanceOutcome?: "kept" | "refunded"; // required info on cancel/return
}

/** Give reserved stock back — guaranteed to run at most once per order. */
async function restoreStockOnce(
  order: OrderDoc,
  session: mongoose.ClientSession,
): Promise<void> {
  const marked = await Order.updateOne(
    { _id: order._id, stockRestored: false },
    { $set: { stockRestored: true } },
    { session },
  );
  if (marked.modifiedCount !== 1) return; // already restored earlier
  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product, "variants.sku": item.sku },
      { $inc: { "variants.$.stock": item.quantity, totalStock: item.quantity } },
      { session },
    );
  }
}

export async function changeOrderStatus(
  orderId: string,
  to: OrderStatus,
  actor: Actor,
  options: ChangeStatusOptions = {},
): Promise<OrderDoc> {
  await connectDb();
  const session = await mongoose.startSession();
  try {
    let updated: OrderDoc | null = null;
    await session.withTransaction(async () => {
      const order = await Order.findById(orderId).session(session);
      if (!order) throw new OrderAdminError("অর্ডারটি পাওয়া যায়নি।");
      if (!canTransition(order.status, to))
        throw new OrderAdminError(
          `"${order.status}" থেকে "${to}" এ যাওয়া সম্ভব নয়।`,
        );

      const before = order.status;
      order.status = to;
      order.statusHistory.push({ status: to, at: new Date(), note: options.note });

      if (to === "confirmed") {
        order.payment.status = "verified";
        order.payment.verifiedAt = new Date();
        if (actor.id) order.payment.verifiedBy = new Types.ObjectId(actor.id);
      }
      if (to === "rejected") order.payment.status = "rejected";
      if (shouldReleaseTrxId(to)) order.payment.trxIdActive = false;
      if ((to === "cancelled" || to === "returned") && options.advanceOutcome)
        order.payment.advanceOutcome = options.advanceOutcome;

      await order.save({ session });
      if (shouldRestoreStock(to)) await restoreStockOnce(order, session);

      await AuditLog.create(
        [
          {
            actor: actor.id ? new Types.ObjectId(actor.id) : null,
            actorName: actor.name,
            action: `order.status.${to}`,
            targetType: "Order",
            targetId: order.orderNumber,
            note: options.note,
            before: { status: before },
            after: { status: to },
          },
        ],
        { session },
      );
      updated = order.toObject();
    });
    if (!updated) throw new OrderAdminError("স্ট্যাটাস বদলানো যায়নি।");
    return updated;
  } finally {
    await session.endSession();
  }
}
