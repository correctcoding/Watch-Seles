// Order status state machine — the ONLY place that knows which status
// changes are allowed. Admin UI and actions all go through this.
import type { OrderStatus } from "@/models/Order";

const transitions: Record<OrderStatus, OrderStatus[]> = {
  payment_review: ["confirmed", "rejected", "cancelled"],
  confirmed: ["shipped", "cancelled"],
  shipped: ["delivered", "returned"],
  delivered: ["returned"],
  cancelled: [],
  rejected: [],
  returned: [],
};

export function canTransition(from: OrderStatus, to: OrderStatus): boolean {
  return transitions[from]?.includes(to) ?? false;
}

export function allowedNextStatuses(from: OrderStatus): OrderStatus[] {
  return transitions[from] ?? [];
}

/** Statuses after which the reserved stock must be given back (once). */
export function shouldRestoreStock(to: OrderStatus): boolean {
  return to === "cancelled" || to === "rejected" || to === "returned";
}

/** Statuses that release the TrxID so the admin can fix typos / reuse. */
export function shouldReleaseTrxId(to: OrderStatus): boolean {
  return to === "cancelled" || to === "rejected";
}

export const statusLabelsBn: Record<OrderStatus, string> = {
  payment_review: "পেমেন্ট যাচাই চলছে",
  confirmed: "কনফার্ম হয়েছে",
  shipped: "কুরিয়ারে পাঠানো হয়েছে",
  delivered: "ডেলিভারি সম্পন্ন",
  cancelled: "বাতিল",
  rejected: "পেমেন্ট বাতিল",
  returned: "ফেরত",
};
