// Printable invoice with full item table and payment summary — admin only.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/adminGuard";
import { getAdminOrder } from "@/services/adminOrders";
import { getSettings } from "@/services/settings";
import { formatDhaka } from "@/lib/dates";
import PrintFrame from "@/components/admin/PrintFrame";

export const metadata: Metadata = { title: "Invoice", robots: { index: false } };
export const dynamic = "force-dynamic";

const taka = (n: number) => `৳${n.toLocaleString("en-US")}`;

export default async function InvoicePage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const [order, settings] = await Promise.all([getAdminOrder(id), getSettings()]);
  if (!order) notFound();

  const advance = order.advanceAmount ?? order.deliveryCharge;

  return (
    <PrintFrame>
      <div className="font-bangla">
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #111", paddingBottom: 8 }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: 18 }}>Subhanallah Collection ilmika</p>
            <p style={{ fontSize: 12 }}>{settings.phoneNumber || "ফোন: [নম্বর সেটিংসে দিন]"}</p>
            <p style={{ fontSize: 12 }}>{settings.address || "[ঠিকানা সেটিংসে দিন]"}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 14, fontWeight: 700 }}>ইনভয়েস</p>
            <p style={{ letterSpacing: 1 }}>{order.orderNumber}</p>
            <p style={{ fontSize: 12 }}>{formatDhaka(order.createdAt)}</p>
          </div>
        </div>

        <div style={{ marginTop: 12, fontSize: 13 }}>
          <p><strong>ক্রেতা:</strong> {order.customer.name} — {order.customer.phone}</p>
          <p><strong>ঠিকানা:</strong> {order.address}</p>
        </div>

        <table style={{ marginTop: 12 }}>
          <thead>
            <tr><th>পণ্য</th><th>দাম</th><th>পরিমাণ</th><th>মোট</th></tr>
          </thead>
          <tbody>
            {order.items.map((item, i) => (
              <tr key={i}>
                <td>{item.name}{item.color ? ` (${item.color})` : ""}</td>
                <td>{taka(item.unitPrice)}</td>
                <td>{item.quantity}</td>
                <td>{taka(item.unitPrice * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <table style={{ marginTop: 12, maxWidth: 320, marginLeft: "auto" }}>
          <tbody>
            <tr><td>পণ্যের দাম</td><td>{taka(order.subtotal)}</td></tr>
            {order.discount > 0 && (
              <tr><td>ডিসকাউন্ট{order.couponCode ? ` (${order.couponCode})` : ""}</td><td>−{taka(order.discount)}</td></tr>
            )}
            <tr><td>ডেলিভারি চার্জ</td><td>{taka(order.deliveryCharge)}</td></tr>
            <tr><td>অগ্রিম পরিশোধ ({order.payment.method === "bkash" ? "bKash" : "Nagad"})</td><td>−{taka(advance)}</td></tr>
            <tr><td><strong>ডেলিভারিতে দিতে হবে (COD)</strong></td><td><strong>{taka(order.codAmount)}</strong></td></tr>
          </tbody>
        </table>

        <p style={{ marginTop: 16, fontSize: 12, textAlign: "center", color: "#555" }}>
          Subhanallah Collection ilmika — ধন্যবাদ আপনার অর্ডারের জন্য।
        </p>
      </div>
    </PrintFrame>
  );
}
