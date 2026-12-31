// Printable courier slip: receiver, address, COD amount — admin only.
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { requireAdminPage } from "@/lib/adminGuard";
import { getAdminOrder } from "@/services/adminOrders";
import { getSettings } from "@/services/settings";
import PrintFrame from "@/components/admin/PrintFrame";

export const metadata: Metadata = { title: "Courier Slip", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SlipPage({ params }: { params: Promise<{ id: string }> }) {
  await requireAdminPage();
  const { id } = await params;
  if (!/^[a-f0-9]{24}$/i.test(id)) notFound();
  const [order, settings] = await Promise.all([getAdminOrder(id), getSettings()]);
  if (!order) notFound();

  return (
    <PrintFrame>
      <div className="font-bangla">
        <div style={{ display: "flex", justifyContent: "space-between", borderBottom: "2px solid #111", paddingBottom: 8 }}>
          <div>
            <p style={{ fontWeight: 700, fontSize: 18 }}>Subhanallah Collection ilmika</p>
            <p style={{ fontSize: 12 }}>{settings.phoneNumber || "ফোন: [নম্বর সেটিংসে দিন]"}</p>
          </div>
          <div style={{ textAlign: "right" }}>
            <p style={{ fontSize: 12 }}>কুরিয়ার স্লিপ</p>
            <p style={{ fontWeight: 700, letterSpacing: 1 }}>{order.orderNumber}</p>
          </div>
        </div>

        <div style={{ marginTop: 16 }}>
          <p style={{ fontSize: 12, color: "#555" }}>প্রাপক</p>
          <p style={{ fontSize: 18, fontWeight: 700 }}>{order.customer.name}</p>
          <p style={{ fontSize: 16, fontWeight: 600 }}>{order.customer.phone}</p>
          <p style={{ fontSize: 14, marginTop: 4 }}>
            {order.address} ({order.area === "inside_dhaka" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"})
          </p>
        </div>

        <div style={{ marginTop: 16, border: "2px solid #111", padding: 12, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 14 }}>ডেলিভারিতে কালেক্ট করুন (COD)</span>
          <span style={{ fontSize: 22, fontWeight: 700 }}>৳{order.codAmount.toLocaleString("en-US")}</span>
        </div>

        <p style={{ marginTop: 12, fontSize: 12 }}>
          প্যাকেট: {order.items.reduce((s, i) => s + i.quantity, 0)}টি আইটেম
          {order.courierName ? ` · কুরিয়ার: ${order.courierName}` : ""}
          {order.trackingCode ? ` · ট্র্যাকিং: ${order.trackingCode}` : ""}
        </p>
      </div>
    </PrintFrame>
  );
}
