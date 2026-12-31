"use client";
// Full product editor: name, category, description, images (upload/remove/
// reorder), variants, specs, flags — with a live mini preview.

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { ArrowDown, ArrowUp, Loader2, Plus, Trash2, Upload } from "lucide-react";
import { createProductAction, updateProductAction } from "@/actions/adminProducts";
import { uploadImageAction } from "@/actions/adminUpload";
import type { AdminCategoryOption, AdminProductDetail } from "@/services/adminProducts";
import { formatTaka } from "@/lib/format";

interface ProductFormProps {
  categories: AdminCategoryOption[];
  initial?: AdminProductDetail;
}

interface VariantRow { sku: string; color: string; price: string; stock: string }
interface SpecRow { labelBn: string; value: string }
interface ImageRow { url: string; alt: string }

const input =
  "w-full rounded-xs border border-line bg-raised px-3 py-2 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";
const label = "block font-bangla text-xs text-mist mb-1";

export default function ProductForm({ categories, initial }: ProductFormProps) {
  const router = useRouter();
  const fileRef = useRef<HTMLInputElement>(null);
  const [name, setName] = useState(initial?.name ?? "");
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? "");
  const [brand, setBrand] = useState(initial?.brand ?? "");
  const [descriptionBn, setDescriptionBn] = useState(initial?.descriptionBn ?? "");
  const [images, setImages] = useState<ImageRow[]>(initial?.images ?? []);
  const [variants, setVariants] = useState<VariantRow[]>(
    initial?.variants.map((v) => ({ sku: v.sku, color: v.color, price: String(v.price), stock: String(v.stock) })) ?? [
      { sku: "", color: "", price: "", stock: "0" },
    ],
  );
  const [specs, setSpecs] = useState<SpecRow[]>(initial?.specs ?? []);
  const [codAvailable, setCodAvailable] = useState(initial?.codAvailable ?? true);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? false);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isNewArrival, setIsNewArrival] = useState(initial?.isNewArrival ?? false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, startSave] = useTransition();

  async function onUpload(fileList: FileList | null) {
    if (!fileList?.length) return;
    setUploading(true);
    setError("");
    for (const file of Array.from(fileList)) {
      const fd = new FormData();
      fd.set("file", file);
      const res = await uploadImageAction(fd);
      if (res.ok) setImages((prev) => [...prev, { url: res.url, alt: name }]);
      else setError(res.error);
    }
    setUploading(false);
    if (fileRef.current) fileRef.current.value = "";
  }

  function moveImage(index: number, dir: -1 | 1) {
    setImages((prev) => {
      const next = [...prev];
      const j = index + dir;
      if (j < 0 || j >= next.length) return prev;
      [next[index], next[j]] = [next[j], next[index]];
      return next;
    });
  }

  function save() {
    setError("");
    const payload = {
      name,
      categoryId,
      brand,
      descriptionBn,
      images,
      variants: variants.map((v) => ({
        sku: v.sku.trim(),
        color: v.color.trim(),
        price: Number(v.price),
        stock: Number(v.stock),
      })),
      specs: specs.filter((s) => s.labelBn.trim() && s.value.trim()),
      codAvailable,
      isPublished,
      isFeatured,
      isNewArrival,
    };
    startSave(async () => {
      const res = initial
        ? await updateProductAction(initial.id, payload)
        : await createProductAction(payload);
      if (res.ok) {
        router.push("/admin/products");
        router.refresh();
      } else {
        setError(res.error);
      }
    });
  }

  const previewPrice = Number(variants[0]?.price) || 0;

  return (
    <form onSubmit={(e) => { e.preventDefault(); save(); }} className="grid gap-8 lg:grid-cols-[1fr_280px]">
      <div className="space-y-6">
        <section className="space-y-3">
          <div>
            <span className={label}>পণ্যের নাম *</span>
            <input className={input} value={name} onChange={(e) => setName(e.target.value)} required minLength={3} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <span className={label}>ক্যাটাগরি *</span>
              <select className={input} value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div>
              <span className={label}>ব্র্যান্ড</span>
              <input className={input} value={brand} onChange={(e) => setBrand(e.target.value)} />
            </div>
          </div>
          <div>
            <span className={label}>বিবরণ (বাংলা)</span>
            <textarea className={input} rows={5} value={descriptionBn} onChange={(e) => setDescriptionBn(e.target.value)} />
          </div>
        </section>

        <section>
          <p className="font-bangla text-sm font-semibold text-gold">ছবি</p>
          <div className="mt-2 flex flex-wrap gap-3">
            {images.map((img, i) => (
              <div key={img.url} className="relative">
                <div className="relative h-20 w-20 overflow-hidden rounded-xs border border-line bg-panel">
                  <Image src={img.url} alt="" fill sizes="80px" className="object-cover" />
                </div>
                <div className="mt-1 flex justify-center gap-1">
                  <button type="button" onClick={() => moveImage(i, -1)} className="p-0.5 text-mist hover:text-gold" aria-label="আগে আনুন"><ArrowUp className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => moveImage(i, 1)} className="p-0.5 text-mist hover:text-gold" aria-label="পরে নিন"><ArrowDown className="h-3.5 w-3.5" /></button>
                  <button type="button" onClick={() => setImages((prev) => prev.filter((_, j) => j !== i))} className="p-0.5 text-mist hover:text-bad" aria-label="মুছুন"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-xs border border-dashed border-line font-bangla text-[10px] text-mist hover:border-gold hover:text-gold disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {uploading ? "হচ্ছে..." : "আপলোড"}
            </button>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" multiple hidden onChange={(e) => void onUpload(e.target.files)} />
          </div>
          <p className="mt-1 font-bangla text-xs text-mist">JPG/PNG/WebP, সর্বোচ্চ 4MB। প্রথম ছবিটিই মূল ছবি।</p>
        </section>

        <section>
          <p className="font-bangla text-sm font-semibold text-gold">ভ্যারিয়েন্ট (কালার, দাম, স্টক)</p>
          <div className="mt-2 space-y-2">
            {variants.map((v, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_80px_70px_32px] items-center gap-2">
                <input className={input} placeholder="SKU (যেমন W-101-BLK)" value={v.sku} onChange={(e) => setVariants((p) => p.map((x, j) => (j === i ? { ...x, sku: e.target.value } : x)))} required />
                <input className={input} placeholder="কালার" value={v.color} onChange={(e) => setVariants((p) => p.map((x, j) => (j === i ? { ...x, color: e.target.value } : x)))} required />
                <input className={input} placeholder="দাম" inputMode="numeric" value={v.price} onChange={(e) => setVariants((p) => p.map((x, j) => (j === i ? { ...x, price: e.target.value } : x)))} required />
                <input className={input} placeholder="স্টক" inputMode="numeric" value={v.stock} onChange={(e) => setVariants((p) => p.map((x, j) => (j === i ? { ...x, stock: e.target.value } : x)))} required />
                <button type="button" onClick={() => setVariants((p) => p.filter((_, j) => j !== i))} disabled={variants.length === 1} className="p-1 text-mist hover:text-bad disabled:opacity-30" aria-label="বাদ দিন"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setVariants((p) => [...p, { sku: "", color: "", price: "", stock: "0" }])} className="mt-2 inline-flex items-center gap-1 font-bangla text-xs text-gold hover:text-gold-bright">
            <Plus className="h-3.5 w-3.5" /> আরেকটি ভ্যারিয়েন্ট
          </button>
        </section>

        <section>
          <p className="font-bangla text-sm font-semibold text-gold">স্পেসিফিকেশন</p>
          <div className="mt-2 space-y-2">
            {specs.map((s, i) => (
              <div key={i} className="grid grid-cols-[1fr_1fr_32px] items-center gap-2">
                <input className={input} placeholder="নাম (যেমন: ডায়ালের মাপ)" value={s.labelBn} onChange={(e) => setSpecs((p) => p.map((x, j) => (j === i ? { ...x, labelBn: e.target.value } : x)))} />
                <input className={input} placeholder="মান (যেমন: 42 mm)" value={s.value} onChange={(e) => setSpecs((p) => p.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))} />
                <button type="button" onClick={() => setSpecs((p) => p.filter((_, j) => j !== i))} className="p-1 text-mist hover:text-bad" aria-label="বাদ দিন"><Trash2 className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
          <button type="button" onClick={() => setSpecs((p) => [...p, { labelBn: "", value: "" }])} className="mt-2 inline-flex items-center gap-1 font-bangla text-xs text-gold hover:text-gold-bright">
            <Plus className="h-3.5 w-3.5" /> স্পেক যোগ করুন
          </button>
        </section>

        <section className="flex flex-wrap gap-5 font-bangla text-sm">
          {([
            ["ক্যাশ অন ডেলিভারি (COD) চালু", codAvailable, setCodAvailable],
            ["প্রকাশিত (শপে দেখাবে)", isPublished, setIsPublished],
            ["Best Sellers-এ দেখান", isFeatured, setIsFeatured],
            ["New Arrival ব্যাজ", isNewArrival, setIsNewArrival],
          ] as const).map(([text, value, setter]) => (
            <label key={text} className="flex cursor-pointer items-center gap-2">
              <input type="checkbox" checked={value} onChange={(e) => setter(e.target.checked)} className="h-4 w-4 accent-[#C9A96A]" />
              {text}
            </label>
          ))}
        </section>

        {error && <p role="alert" className="border border-bad/40 bg-bad/10 px-4 py-3 font-bangla text-sm text-bad">{error}</p>}

        <button type="submit" disabled={saving} className="flex items-center gap-2 bg-gold px-8 py-3 font-bangla text-sm font-semibold text-ink hover:bg-gold-bright disabled:opacity-50">
          {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
          {initial ? "সেভ করুন" : "পণ্য তৈরি করুন"}
        </button>
      </div>

      {/* Mini preview */}
      <aside className="h-fit rounded-xs border border-line bg-coal p-4">
        <p className="font-bangla text-xs text-mist">প্রিভিউ</p>
        <div className="relative mt-2 aspect-square overflow-hidden rounded-xs border border-line bg-panel">
          {images[0] && <Image src={images[0].url} alt="" fill sizes="280px" className="object-cover" />}
        </div>
        <p className="mt-3 line-clamp-2 text-sm">{name || "পণ্যের নাম"}</p>
        <p className="mt-1 text-sm text-gold">{previewPrice > 0 ? formatTaka(previewPrice) : "দাম"}</p>
        <p className={`mt-1 font-bangla text-xs ${isPublished ? "text-ok" : "text-mist"}`}>
          {isPublished ? "শপে দেখা যাবে" : "অপ্রকাশিত (শুধু অ্যাডমিন দেখছেন)"}
        </p>
      </aside>
    </form>
  );
}
