// Admin reports: date-range sales summary + CSV downloads (orders/products).
import type { Metadata } from "next";
import { Download } from "lucide-react";
import { requireAdminPage } from "@/lib/adminGuard";
import { getSalesReport } from "@/services/adminOrders";
import { reportRangeSchema } from "@/validators/admin";
import { formatTaka } from "@/lib/format";

export const metadata: Metadata = { title: "Reports — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

/** "YYYY-MM-DD" (Dhaka) → UTC Date at that day's 00:00 +06:00. */
const dhakaDate = (d: string, plusDays = 0) =>
  new Date(new Date(`${d}T00:00:00+06:00`).getTime() + plusDays * 86_400_000);

/** Today / N days ago as "YYYY-MM-DD" in Dhaka time. */
const dhakaDayString = (daysAgo: number) =>
  new Date(Date.now() + 6 * 3600_000 - daysAgo * 86_400_000)
    .toISOString()
    .slice(0, 10);

interface PageProps {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function AdminReportsPage({ searchParams }: PageProps) {
  await requireAdminPage();
  const params = await searchParams;
  const parsed = reportRangeSchema.safeParse({ from: params.from, to: params.to });

  const today = dhakaDayString(0);
  const from = parsed.success ? parsed.data.from : dhakaDayString(29);
  const to = parsed.success ? parsed.data.to : today;
  const report = await getSalesReport(dhakaDate(from), dhakaDate(to, 1));

  const rows = [
    { label: "মোট অর্ডার", value: String(report.orderCount) },
    { label: "পণ্য বিক্রি (ডিসকাউন্টের পরে, বাতিল বাদে)", value: formatTaka(report.productSales) },
    { label: "ডেলিভারি চার্জ (অগ্রিম নেওয়া)", value: formatTaka(report.deliveryCharges) },
    { label: "ডেলিভারি সম্পন্ন", value: String(report.deliveredCount) },
    { label: "ফেরত", value: String(report.returnedCount) },
    { label: "বাতিল", value: String(report.cancelledCount) },
    { label: "পেমেন্ট বাতিল", value: String(report.rejectedCount) },
  ];

  const csvQuery = `?from=${from}&to=${to}`;

  return (
    <div className="max-w-2xl">
      <h1 className="font-display text-2xl">Reports</h1>

      <form method="GET" className="mt-4 flex flex-wrap items-end gap-2">
        <label className="flex flex-col gap-1 font-bangla text-xs text-mist">
          শুরু
          <input type="date" name="from" defaultValue={from} max={today} className="rounded-xs border border-line bg-raised px-3 py-2 text-sm focus:border-gold focus:outline-none" />
        </label>
        <label className="flex flex-col gap-1 font-bangla text-xs text-mist">
          শেষ
          <input type="date" name="to" defaultValue={to} max={today} className="rounded-xs border border-line bg-raised px-3 py-2 text-sm focus:border-gold focus:outline-none" />
        </label>
        <button type="submit" className="bg-gold px-5 py-2 font-bangla text-sm font-medium text-ink hover:bg-gold-bright">
          দেখুন
        </button>
      </form>

      <div className="mt-5 rounded-xs border border-line">
        <dl className="divide-y divide-line">
          {rows.map((row) => (
            <div key={row.label} className="flex items-center justify-between px-4 py-3">
              <dt className="font-bangla text-sm text-mist">{row.label}</dt>
              <dd className="text-sm font-semibold">{row.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      <p className="mt-2 font-bangla text-xs text-mist">
        {from} থেকে {to} (ঢাকা সময়) — অর্ডার তৈরির তারিখ অনুযায়ী।
      </p>

      <h2 className="mt-8 font-bangla text-sm font-semibold">CSV ব্যাকআপ ডাউনলোড</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={`/api/admin/export/orders${csvQuery}`} className="inline-flex items-center gap-2 border border-gold px-4 py-2 font-bangla text-sm text-gold hover:bg-gold hover:text-ink">
          <Download className="h-4 w-4" aria-hidden /> অর্ডার (এই রেঞ্জ)
        </a>
        <a href="/api/admin/export/orders" className="inline-flex items-center gap-2 border border-line px-4 py-2 font-bangla text-sm text-mist hover:border-gold hover:text-gold">
          <Download className="h-4 w-4" aria-hidden /> সব অর্ডার (সর্বশেষ ৫০০০)
        </a>
        <a href="/api/admin/export/products" className="inline-flex items-center gap-2 border border-line px-4 py-2 font-bangla text-sm text-mist hover:border-gold hover:text-gold">
          <Download className="h-4 w-4" aria-hidden /> সব পণ্য
        </a>
      </div>
    </div>
  );
}
