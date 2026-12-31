// Admin order queries: list/detail, dashboard counts, sales report, CSV.
import { connectDb } from "@/lib/db";
import { Order, type OrderDoc, type OrderStatus, ORDER_STATUSES } from "@/models/Order";
import { Product } from "@/models/Product";
import { escapeRegex } from "@/validators/common";

const PER_PAGE = 20;

export interface AdminOrderRow {
  id: string;
  orderNumber: string;
  customerName: string;
  phone: string;
  status: OrderStatus;
  paymentStatus: string;
  method: string;
  advanceAmount: number;
  codAmount: number;
  createdAt: string;
}

export interface AdminOrderPage {
  items: AdminOrderRow[];
  total: number;
  page: number;
  totalPages: number;
}

function toRow(o: OrderDoc): AdminOrderRow {
  return {
    id: String(o._id),
    orderNumber: o.orderNumber,
    customerName: o.customer.name,
    phone: o.customer.phone,
    status: o.status,
    paymentStatus: o.payment.status,
    method: o.payment.method,
    advanceAmount: o.advanceAmount ?? o.deliveryCharge,
    codAmount: o.codAmount,
    createdAt: o.createdAt.toISOString(),
  };
}

export async function listAdminOrders(
  q?: string,
  status?: string,
  page = 1,
): Promise<AdminOrderPage> {
  await connectDb();
  const filter: Record<string, unknown> = {};
  if (status && (ORDER_STATUSES as readonly string[]).includes(status))
    filter.status = status;
  if (q?.trim()) {
    const rx = { $regex: escapeRegex(q.trim()), $options: "i" };
    filter.$or = [{ orderNumber: rx }, { "customer.phone": rx }, { "customer.name": rx }];
  }
  const total = await Order.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / PER_PAGE));
  const safePage = Math.min(Math.max(1, page), totalPages);
  const docs = await Order.find(filter)
    .sort({ createdAt: -1 })
    .skip((safePage - 1) * PER_PAGE)
    .limit(PER_PAGE)
    .lean<OrderDoc[]>();
  return { items: docs.map(toRow), total, page: safePage, totalPages };
}

/** Full order for the admin detail + print pages. */
export async function getAdminOrder(id: string): Promise<OrderDoc | null> {
  await connectDb();
  return Order.findById(id).lean<OrderDoc | null>();
}

export interface DashboardStats {
  todayOrders: number;
  paymentsWaiting: number;
  toShip: number;
  lowStock: number;
  daily: { date: string; orders: number; sales: number }[];
}

/** Day boundaries in Asia/Dhaka (UTC+6, no DST). */
function dhakaDayStart(daysAgo: number): Date {
  const now = Date.now() + 6 * 3600_000;
  const day = Math.floor(now / 86_400_000) - daysAgo;
  return new Date(day * 86_400_000 - 6 * 3600_000);
}

export async function getDashboardStats(): Promise<DashboardStats> {
  await connectDb();
  const [todayOrders, paymentsWaiting, toShip, lowStock] = [
    await Order.countDocuments({ createdAt: { $gte: dhakaDayStart(0) } }),
    await Order.countDocuments({ status: "payment_review" }),
    await Order.countDocuments({ status: "confirmed" }),
    await Product.countDocuments({
      isArchived: false,
      isPublished: true,
      totalStock: { $lte: 5 },
    }),
  ];

  const since = dhakaDayStart(13);
  const docs = await Order.find({
    createdAt: { $gte: since },
    status: { $nin: ["cancelled", "rejected"] },
  })
    .select("createdAt subtotal discount")
    .lean();

  const daily: { date: string; orders: number; sales: number }[] = [];
  for (let i = 13; i >= 0; i--) {
    const start = dhakaDayStart(i).getTime();
    const end = start + 86_400_000;
    const dayDocs = docs.filter(
      (d) => d.createdAt.getTime() >= start && d.createdAt.getTime() < end,
    );
    daily.push({
      date: new Date(start + 6 * 3600_000).toISOString().slice(5, 10),
      orders: dayDocs.length,
      sales: dayDocs.reduce((sum, d) => sum + d.subtotal - d.discount, 0),
    });
  }
  return { todayOrders, paymentsWaiting, toShip, lowStock, daily };
}

export interface SalesReport {
  orderCount: number;
  productSales: number; // sum(subtotal - discount), non-cancelled/rejected
  deliveryCharges: number;
  returnedCount: number;
  cancelledCount: number;
  rejectedCount: number;
  deliveredCount: number;
}

export async function getSalesReport(from: Date, to: Date): Promise<SalesReport> {
  await connectDb();
  const docs = await Order.find({ createdAt: { $gte: from, $lt: to } })
    .select("status subtotal discount deliveryCharge")
    .lean();
  const active = docs.filter((d) => d.status !== "cancelled" && d.status !== "rejected");
  return {
    orderCount: docs.length,
    productSales: active.reduce((s, d) => s + d.subtotal - d.discount, 0),
    deliveryCharges: active.reduce((s, d) => s + d.deliveryCharge, 0),
    returnedCount: docs.filter((d) => d.status === "returned").length,
    cancelledCount: docs.filter((d) => d.status === "cancelled").length,
    rejectedCount: docs.filter((d) => d.status === "rejected").length,
    deliveredCount: docs.filter((d) => d.status === "delivered").length,
  };
}

/** Minimal CSV escaping. */
export function csvCell(value: string | number): string {
  const s = String(value);
  return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export async function ordersCsv(from?: Date, to?: Date): Promise<string> {
  await connectDb();
  const filter: Record<string, unknown> = {};
  if (from && to) filter.createdAt = { $gte: from, $lt: to };
  const docs = await Order.find(filter).sort({ createdAt: -1 }).limit(5000).lean<OrderDoc[]>();
  const header =
    "orderNumber,date,name,phone,address,area,status,method,trxId,sender,subtotal,discount,deliveryCharge,advance,cod,courier,tracking";
  const rows = docs.map((o) =>
    [
      o.orderNumber,
      o.createdAt.toISOString(),
      o.customer.name,
      o.customer.phone,
      o.address,
      o.area,
      o.status,
      o.payment.method,
      o.payment.trxId,
      o.payment.senderNumber,
      o.subtotal,
      o.discount,
      o.deliveryCharge,
      o.advanceAmount ?? o.deliveryCharge,
      o.codAmount,
      o.courierName ?? "",
      o.trackingCode ?? "",
    ]
      .map(csvCell)
      .join(","),
  );
  return [header, ...rows].join("\n");
}

export async function productsCsv(): Promise<string> {
  await connectDb();
  const docs = await Product.find({ isArchived: false }).lean();
  const header = "name,slug,category,sku,color,price,stock,published,codAvailable";
  const rows: string[] = [];
  for (const p of docs) {
    for (const v of p.variants) {
      rows.push(
        [p.name, p.slug, p.categorySlug, v.sku, v.color, v.price, v.stock,
          p.isPublished ? "yes" : "no", p.codAvailable === false ? "no" : "yes"]
          .map(csvCell)
          .join(","),
      );
    }
  }
  return [header, ...rows].join("\n");
}
