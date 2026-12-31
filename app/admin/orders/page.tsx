// Admin order list: search + status filter + pagination.
import type { Metadata } from "next";
import Link from "next/link";
import { requireAdminPage } from "@/lib/adminGuard";
import { listAdminOrders } from "@/services/adminOrders";
import { statusLabelsBn } from "@/services/orderStatus";
import { ORDER_STATUSES, type OrderStatus } from "@/models/Order";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";

export const metadata: Metadata = { title: "Orders — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

const statusColor: Record<OrderStatus, string> = {
  payment_review: "text-gold",
  confirmed: "text-ok",
  shipped: "text-ivory",
  delivered: "text-ok",
  cancelled: "text-mist",
  rejected: "text-bad",
  returned: "text-bad",
};

interface AdminOrdersPageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminOrdersPage({ searchParams }: AdminOrdersPageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const q = typeof params.q === "string" ? params.q : undefined;
  const status = typeof params.status === "string" ? params.status : undefined;
  const page = Number(params.page) || 1;
  const result = await listAdminOrders(q, status, page);

  const qs = (p: number) => {
    const sp = new URLSearchParams();
    if (q) sp.set("q", q);
    if (status) sp.set("status", status);
    if (p > 1) sp.set("page", String(p));
    const s = sp.toString();
    return s ? `/admin/orders?${s}` : "/admin/orders";
  };

  return (
    <div>
      <h1 className="font-display text-2xl">Orders</h1>

      <form method="GET" className="mt-4 flex flex-wrap gap-2">
        <input
          type="search"
          name="q"
          defaultValue={q}
          placeholder="অর্ডার নম্বর / ফোন / নাম"
          className="w-56 rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none"
        />
        <select
          name="status"
          defaultValue={status ?? ""}
          className="rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm focus:border-gold focus:outline-none"
        >
          <option value="">সব স্ট্যাটাস</option>
          {ORDER_STATUSES.map((s) => (
            <option key={s} value={s}>{statusLabelsBn[s]}</option>
          ))}
        </select>
        <button type="submit" className="bg-gold px-5 py-2 text-sm font-medium text-ink hover:bg-gold-bright">
          Filter
        </button>
      </form>

      <p className="mt-3 font-bangla text-xs text-mist">{result.total}টি অর্ডার</p>

      {result.items.length === 0 ? (
        <div className="mt-6 rounded-xs border border-line bg-coal p-10 text-center">
          <p className="font-bangla text-mist">কোনো অর্ডার পাওয়া যায়নি।</p>
        </div>
      ) : (
        <div className="mt-3 overflow-x-auto rounded-xs border border-line">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
              <tr>
                <th className="px-3 py-2.5">অর্ডার</th>
                <th className="px-3 py-2.5">ক্রেতা</th>
                <th className="px-3 py-2.5">অগ্রিম / COD</th>
                <th className="px-3 py-2.5">স্ট্যাটাস</th>
                <th className="px-3 py-2.5">সময়</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {result.items.map((o) => (
                <tr key={o.id} className="hover:bg-raised/50">
                  <td className="px-3 py-2.5">
                    <Link href={`/admin/orders/${o.id}`} className="tracking-wider text-gold hover:text-gold-bright">
                      {o.orderNumber}
                    </Link>
                    <p className="text-xs uppercase text-mist">{o.method}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    <p>{o.customerName}</p>
                    <p className="text-xs text-mist">{o.phone}</p>
                  </td>
                  <td className="px-3 py-2.5">
                    {formatTaka(o.advanceAmount)} / {formatTaka(o.codAmount)}
                  </td>
                  <td className={`px-3 py-2.5 font-bangla text-xs ${statusColor[o.status]}`}>
                    {statusLabelsBn[o.status]}
                  </td>
                  <td className="px-3 py-2.5 font-bangla text-xs text-mist">
                    {formatDhaka(o.createdAt)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {result.totalPages > 1 && (
        <div className="mt-4 flex gap-2">
          {result.page > 1 && (
            <Link href={qs(result.page - 1)} className="border border-line px-4 py-1.5 text-sm text-mist hover:border-gold hover:text-gold">আগে</Link>
          )}
          <span className="px-2 py-1.5 text-sm text-mist">{result.page} / {result.totalPages}</span>
          {result.page < result.totalPages && (
            <Link href={qs(result.page + 1)} className="border border-line px-4 py-1.5 text-sm text-mist hover:border-gold hover:text-gold">পরে</Link>
          )}
        </div>
      )}
    </div>
  );
}
