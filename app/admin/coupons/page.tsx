// Admin coupons: list + create/edit form (client component does the form).
import type { Metadata } from "next";
import { requireAdminPage } from "@/lib/adminGuard";
import { listCoupons } from "@/services/adminMisc";
import CouponManager, { type CouponRow } from "@/components/admin/CouponManager";

export const metadata: Metadata = { title: "Coupons — Admin", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminCouponsPage() {
  await requireAdminPage();
  const docs = await listCoupons();
  const rows: CouponRow[] = docs.map((c) => ({
    code: c.code,
    type: c.type,
    value: c.value,
    minOrder: c.minOrder ?? 0,
    expiresAt: c.expiresAt
      ? new Date(c.expiresAt.getTime() + 6 * 3600_000).toISOString().slice(0, 10)
      : "",
    usageLimit: c.usageLimit ?? 0,
    usedCount: c.usedCount ?? 0,
    isActive: c.isActive,
  }));

  return (
    <div className="max-w-3xl">
      <h1 className="font-display text-2xl">Coupons</h1>
      <p className="mt-1 font-bangla text-xs text-mist">
        কুপন কোড বড় হাতের অক্ষর, সংখ্যা ও - দিয়ে লিখুন। লিমিট ০ মানে আনলিমিটেড।
      </p>
      <CouponManager coupons={rows} />
    </div>
  );
}
