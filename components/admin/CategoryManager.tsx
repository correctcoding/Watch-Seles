"use client";
// Category list + add/edit form.
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { upsertCategoryAction } from "@/actions/admin";

export interface CategoryRow {
  name: string;
  nameBn: string;
  slug: string;
  sortOrder: number;
  isActive: boolean;
}

const empty: CategoryRow = { name: "", nameBn: "", slug: "", sortOrder: 0, isActive: true };

export default function CategoryManager({ categories }: { categories: CategoryRow[] }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [form, setForm] = useState<CategoryRow>(empty);
  const [editingSlug, setEditingSlug] = useState("");
  const [error, setError] = useState("");

  function submit() {
    setError("");
    startTransition(async () => {
      const res = await upsertCategoryAction(form);
      if (!res.ok) setError(res.error);
      else {
        setForm(empty);
        setEditingSlug("");
        router.refresh();
      }
    });
  }

  const input =
    "rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";
  const label = "flex flex-col gap-1 font-bangla text-xs text-mist";

  return (
    <div>
      <div className="mt-5 rounded-xs border border-line bg-coal p-4">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label className={label}>
            নাম (English)
            <input type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Men's Watches" className={input} />
          </label>
          <label className={label}>
            বাংলা নাম
            <input type="text" value={form.nameBn} onChange={(e) => setForm({ ...form, nameBn: e.target.value })} placeholder="পুরুষদের ঘড়ি" className={input} />
          </label>
          <label className={label}>
            slug
            <input
              type="text"
              value={form.slug}
              disabled={!!editingSlug}
              onChange={(e) => setForm({ ...form, slug: e.target.value.toLowerCase() })}
              placeholder="mens-watches"
              className={`${input} disabled:opacity-60`}
            />
          </label>
          <label className={label}>
            ক্রম
            <input type="number" value={form.sortOrder} min={0} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} className={input} />
          </label>
        </div>
        <div className="mt-3 flex items-center gap-4">
          <label className="flex items-center gap-2 font-bangla text-sm">
            <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} className="accent-gold" />
            চালু
          </label>
          <button type="button" disabled={pending || !form.name || !form.slug} onClick={submit} className="bg-gold px-5 py-2 font-bangla text-sm font-medium text-ink hover:bg-gold-bright disabled:opacity-50">
            Save category
          </button>
          {editingSlug && (
            <button type="button" onClick={() => { setForm(empty); setEditingSlug(""); }} className="font-bangla text-sm text-mist hover:text-ivory">
              বাতিল
            </button>
          )}
        </div>
        {error && <p className="mt-2 font-bangla text-sm text-bad" role="alert">{error}</p>}
      </div>

      <div className="mt-5 overflow-x-auto rounded-xs border border-line">
        <table className="w-full min-w-[480px] text-left text-sm">
          <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
            <tr>
              <th className="px-3 py-2.5">নাম</th>
              <th className="px-3 py-2.5">slug</th>
              <th className="px-3 py-2.5">ক্রম</th>
              <th className="px-3 py-2.5">অবস্থা</th>
              <th className="px-3 py-2.5"></th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {categories.map((c) => (
              <tr key={c.slug} className="hover:bg-raised/50">
                <td className="px-3 py-2.5">{c.name}{c.nameBn && <span className="ml-1 font-bangla text-xs text-mist">({c.nameBn})</span>}</td>
                <td className="px-3 py-2.5 text-xs text-mist">{c.slug}</td>
                <td className="px-3 py-2.5">{c.sortOrder}</td>
                <td className="px-3 py-2.5 font-bangla text-xs">{c.isActive ? <span className="text-ok">চালু</span> : <span className="text-mist">বন্ধ</span>}</td>
                <td className="px-3 py-2.5 text-right">
                  <button type="button" onClick={() => { setForm(c); setEditingSlug(c.slug); }} className="font-bangla text-xs text-gold hover:underline">এডিট</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
