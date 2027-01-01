// Admin customers: grouped by phone from real orders, block/unblock.
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { listCustomers } from "@/services/adminMisc";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";
import BlockPhoneButton from "@/components/admin/BlockPhoneButton";
import TempPasswordButton from "@/components/admin/TempPasswordButton";

export const metadata: Metadata = { title: "Customers — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminCustomersPage() {
  await requireAdminPage();
  const customers = await listCustomers();

  return (
    <div>
      <h1 className="font-display text-2xl">Customers</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        অর্ডার থেকে তৈরি তালিকা (বাতিল অর্ডার বাদে)। ব্লক করলে ওই নম্বর থেকে আর
        অর্ডার দেওয়া যাবে না।
      </p>

      {customers.length === 0 ? (
        <div className="mt-6 rounded-xs border border-line bg-coal p-10 text-center">
          <p className="font-bangla text-mist">এখনও কোনো ক্রেতা নেই।</p>
        </div>
      ) : (
        <div className="mt-5 overflow-x-auto rounded-xs border border-line">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
              <tr>
                <th className="px-3 py-2.5">ক্রেতা</th>
                <th className="px-3 py-2.5">অর্ডার</th>
                <th className="px-3 py-2.5">মোট কেনা</th>
                <th className="px-3 py-2.5">শেষ অর্ডার</th>
                <th className="px-3 py-2.5">অবস্থা</th>
                <th className="px-3 py-2.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {customers.map((c) => (
                <tr key={c.phone} className="hover:bg-raised/50">
                  <td className="px-3 py-2.5">
                    <p>{c.name}</p>
                    <p className="text-xs text-mist">{c.phone}</p>
                  </td>
                  <td className="px-3 py-2.5">{c.orderCount}</td>
                  <td className="px-3 py-2.5">{formatTaka(c.totalSpent)}</td>
                  <td className="px-3 py-2.5 font-bangla text-xs text-mist">{formatDhaka(c.lastOrderAt)}</td>
                  <td className="px-3 py-2.5 font-bangla text-xs">
                    {c.isBlocked ? <span className="text-bad">ব্লকড</span> : <span className="text-ok">সচল</span>}
                  </td>
                  <td className="px-3 py-2.5 text-right">
                    <span className="flex flex-wrap justify-end gap-3">
                      <TempPasswordButton phone={c.phone} />
                      <BlockPhoneButton phone={c.phone} isBlocked={c.isBlocked} />
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
