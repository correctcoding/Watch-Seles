"use client";
// Coupon list + add/edit form. Server action validates and audits.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upsertCouponAction, deleteCouponAction } from "@/actions/admin";

export interface CouponRow {
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  expiresAt: string; // "YYYY-MM-DD" or ""
  usageLimit: number;
  usedCount: number;
  isActive: boolean;
}

const empty: CouponRow = {
  code: "",
  type: "percent",
  value: 10,
  minOrder: 0,
  expiresAt: "",
  usageLimit: 0,
  usedCount: 0,
  isActive: true,
};

export default function CouponManager({ coupons }: { coupons: CouponRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<CouponRow>(empty);
  const [error, setError] = useState("");

  function submit() {
    setError("");
    startTransition(async () => {
      const res = await upsertCouponAction({
        code: form.code.trim().toUpperCase(),
        type: form.type,
        value: form.value,
        minOrder: form.minOrder,
        expiresAt: form.expiresAt,
        usageLimit: form.usageLimit,
        isActive: form.isActive,
      });
      if (!res.ok) setError(res.error);
      else {
        setForm(empty);
        router.refresh();
      }
    });
  }

  function remove(code: string) {
    if (!window.confirm(`${code} কুপনটি মুছে ফেলবেন?`)) return;
    startTransition(async () => {
      const res = await deleteCouponAction(code);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  const input =
    "rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";
  const label = "flex flex-col gap-1 font-bangla text-xs text-mist";

  return (
    <div>
      <div className="mt-5 rounded-xs border border-line bg-coal p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <label className={label}>
            কোড
            <input type="text" value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value.toUpperCase() })} placeholder="EID10" className={input} />
          </label>
          <label className={label}>
            ধরন
            <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as CouponRow["type"] })} className={input}>
              <option value="percent">শতাংশ (%)</option>
              <option value="fixed">নির্দিষ্ট টাকা (৳)</option>
            </select>
          </label>
          <label className={label}>
            মান {form.type === "percent" ? "(%)" : "(৳)"}
            <input type="number" value={form.value} min={1} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} className={input} />
          </label>
          <label className={label}>
            ন্যূনতম অর্ডার (৳)
            <input type="number" value={form.minOrder} min={0} onChange={(e) => setForm({ ...form, minOrder: Number(e.target.value) })} className={input} />
          </label>
          <label className={label}>
            মেয়াদ শেষ (ঐচ্ছিক)
            <input type="date" value={form.expiresAt} onChange={(e) => setForm({ ...form, expiresAt: e.target.value })} className={input} />
          </label>
          <label className={label}>
            ব্যবহার লিমিট (০ = আনলিমিটেড)
            <input type="number" value={form.usageLimit} min={0} onChange={(e) => setForm({ ...form, usageLimit: Number(e.target.value) })} className={input} />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <label className="flex items-center gap-2 font-bangla text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-gold" />
            চালু
          </label>
          <button type="button" disabled={pending || !form.code} onClick={submit} className="bg-gold px-5 py-2 font-bangla text-sm font-medium text-ink hover:bg-gold-bright disabled:opacity-50">
            Save coupon
          </button>
        </div>
        {error && <p className="mt-2 font-bangla text-sm text-bad" role="alert">{error}</p>}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xs border border-line">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
            <tr>
              <th className="px-3 py-2.5">কোড</th>
              <th className="px-3 py-2.5">ছাড়</th>
              <th className="px-3 py-2.5">ন্যূনতম</th>
              <th className="px-3 py-2.5">মেয়াদ</th>
              <th className="px-3 py-2.5">ব্যবহার</th>
              <th className="px-3 py-2.5">অবস্থা</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {coupons.length === 0 && (
              <tr><td colSpan={7} className="px-3 py-6 text-center font-bangla text-mist">কোনো কুপন নেই।</td></tr>
            )}
            {coupons.map((c) => (
              <tr key={c.code} className="hover:bg-raised/50">
                <td className="px-3 py-2.5 tracking-wider text-gold">{c.code}</td>
                <td className="px-3 py-2.5">{c.type === "percent" ? `${c.value}%` : `৳${c.value}`}</td>
                <td className="px-3 py-2.5">৳{c.minOrder}</td>
                <td className="px-3 py-2.5 font-bangla text-xs">{c.expiresAt || "—"}</td>
                <td className="px-3 py-2.5">{c.usedCount}{c.usageLimit ? ` / ${c.usageLimit}` : ""}</td>
                <td className="px-3 py-2.5 font-bangla text-xs">{c.isActive ? <span className="text-ok">চালু</span> : <span className="text-mist">বন্ধ</span>}</td>
                <td className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => setForm(c)} className="font-bangla text-xs text-gold hover:underline">এডিট</button>
                  <button type="button" onClick={() => remove(c.code)} className="ml-3 font-bangla text-xs text-bad hover:underline">মুছুন</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
