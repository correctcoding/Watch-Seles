// Read-side order queries for the success page and order tracking.
// Returns plain, safe objects (no internal ids beyond what customers need).
import { connectDb } from "@/lib/db";
import { Order, type OrderStatus } from "@/models/Order";

export interface SafeOrderItem {
  name: string;
  color: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

export interface SafeOrder {
  orderNumber: string;
  status: OrderStatus;
  statusHistory: { status: OrderStatus; at: string }[];
  customerName: string;
  area: "inside_dhaka" | "outside_dhaka";
  items: SafeOrderItem[];
  subtotal: number;
  discount: number;
  deliveryCharge: number;
  advanceAmount: number;
  codAmount: number;
  paymentMethod: "bkash" | "nagad";
  accountNumberPaidTo: string;
  paymentStatus: "pending" | "verified" | "rejected";
  courierName?: string;
  trackingCode?: string;
  createdAt: string;
}

function toSafeOrder(doc: InstanceType<typeof Order> | Record<string, never> | null): SafeOrder | null {
  if (!doc) return null;
  const o = doc as unknown as {
    orderNumber: string;
    status: OrderStatus;
    statusHistory: { status: OrderStatus; at: Date }[];
    customer: { name: string };
    area: "inside_dhaka" | "outside_dhaka";
    items: SafeOrderItem[];
    subtotal: number;
    discount: number;
    deliveryCharge: number;
    advanceAmount?: number;
    codAmount: number;
    payment: {
      method: "bkash" | "nagad";
      accountNumberPaidTo: string;
      status: "pending" | "verified" | "rejected";
    };
    courierName?: string;
    trackingCode?: string;
    createdAt: Date;
  };
  return {
    orderNumber: o.orderNumber,
    status: o.status,
    statusHistory: o.statusHistory.map((h) => ({
      status: h.status,
      at: h.at.toISOString(),
    })),
    customerName: o.customer.name,
    area: o.area,
    items: o.items.map((i) => ({
      name: i.name,
      color: i.color,
      quantity: i.quantity,
      unitPrice: i.unitPrice,
      image: i.image,
    })),
    subtotal: o.subtotal,
    discount: o.discount,
    deliveryCharge: o.deliveryCharge,
    advanceAmount: o.advanceAmount ?? o.deliveryCharge,
    codAmount: o.codAmount,
    paymentMethod: o.payment.method,
    accountNumberPaidTo: o.payment.accountNumberPaidTo,
    paymentStatus: o.payment.status,
    courierName: o.courierName,
    trackingCode: o.trackingCode,
    createdAt: o.createdAt.toISOString(),
  };
}

/** For the success page — order numbers are unguessable. */
export async function getOrderByNumber(orderNumber: string): Promise<SafeOrder | null> {
  await connectDb();
  const doc = await Order.findOne({ orderNumber }).lean();
  return toSafeOrder(doc as never);
}

/** For tracking — requires BOTH order number and the matching phone. */
export async function findOrderForTracking(
  orderNumber: string,
  phone: string,
): Promise<SafeOrder | null> {
  await connectDb();
  const doc = await Order.findOne({ orderNumber, "customer.phone": phone }).lean();
  return toSafeOrder(doc as never);
}
