// Admin dashboard: today's orders, payments waiting, to ship, low stock,
// a simple 14-day sales chart (pure SVG) and quick links.
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/adminGuard";
import { getDashboardStats } from "@/services/adminOrders";
import { formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Dashboard — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  await requireAdminPage();
  const stats = await getDashboardStats();

  const cards = [
    { label: "আজকের অর্ডার", value: stats.todayOrders, href: "/admin/orders" },
    { label: "পেমেন্ট যাচাই বাকি", value: stats.paymentsWaiting, href: "/admin/orders?status=payment_review", highlight: stats.paymentsWaiting > 0 },
    { label: "পাঠানো বাকি", value: stats.toShip, href: "/admin/orders?status=confirmed" },
    { label: "কম স্টক (≤৫)", value: stats.lowStock, href: "/admin/products" },
  ];

  const maxSales = Math.max(1, ...stats.daily.map((d) => d.sales));
  const totalSales14 = stats.daily.reduce((s, d) => s + d.sales, 0);

  return (
    <div>
      <h1 className="font-display text-2xl">Dashboard</h1>
      <div className="mt-5 grid grid-cols-2 gap-3 lg:grid-cols-4">
        {cards.map((card) => (
          <Link
            key={card.label}
            href={card.href}
            className={`rounded-xs border p-4 transition-colors hover:border-gold ${card.highlight ? "border-gold bg-gold/10" : "border-line bg-coal"}`}
          >
            <p className="font-bangla text-xs text-mist">{card.label}</p>
            <p className={`mt-1 text-2xl font-semibold ${card.highlight ? "text-gold" : ""}`}>
              {card.value}
            </p>
          </Link>
        ))}
      </div>

      <div className="mt-8 rounded-xs border border-line bg-coal p-5">
        <div className="flex items-baseline justify-between">
          <h2 className="font-bangla text-sm font-semibold">
            গত ১৪ দিনের বিক্রি (বাতিল বাদে)
          </h2>
          <p className="text-sm text-gold">{formatTaka(totalSales14)}</p>
        </div>
        <svg viewBox="0 0 280 80" className="mt-4 w-full" role="img" aria-label="Sales chart">
          {stats.daily.map((d, i) => {
            const h = Math.round((d.sales / maxSales) * 60);
            return (
              <g key={d.date}>
                <rect
                  x={i * 20 + 4}
                  y={70 - h}
                  width={12}
                  height={Math.max(h, 1)}
                  fill={d.sales > 0 ? "#C9A96A" : "#2a251e"}
                >
                  <title>{`${d.date}: ${formatTaka(d.sales)} (${d.orders} অর্ডার)`}</title>
                </rect>
              </g>
            );
          })}
        </svg>
        <div className="mt-1 flex justify-between font-bangla text-[10px] text-mist">
          <span>{stats.daily[0]?.date}</span>
          <span>আজ</span>
        </div>
      </div>

      <p className="mt-6 font-bangla text-xs text-mist">
        পেমেন্ট যাচাইয়ের জন্য Orders পেজে যান। সবসময় আসল bKash/Nagad অ্যাপে
        টাকা আসা নিশ্চিত করে তবেই Verify চাপবেন।
      </p>
    </div>
  );
}
