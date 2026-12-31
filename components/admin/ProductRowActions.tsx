"use client";
// Publish switch + edit/view/archive buttons for one product row.

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Archive, ExternalLink, Pencil } from "lucide-react";
import { archiveProductAction, setPublishedAction } from "@/actions/adminProducts";

interface ProductRowActionsProps {
  id: string;
  slug: string;
  name: string;
  isPublished: boolean;
}

export default function ProductRowActions({ id, slug, name, isPublished }: ProductRowActionsProps) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    startTransition(async () => {
      const res = await setPublishedAction(id, !isPublished);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  function archive() {
    if (!confirm(`"${name}" আর্কাইভ করবেন? পণ্যটি শপ থেকে সরে যাবে (পুরনো অর্ডার ঠিক থাকবে)।`)) return;
    startTransition(async () => {
      const res = await archiveProductAction(id);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <div className="flex items-center justify-between gap-3">
      <button
        type="button"
        role="switch"
        aria-checked={isPublished}
        disabled={pending}
        onClick={toggle}
        className={`relative h-5 w-9 rounded-full transition-colors ${isPublished ? "bg-gold" : "bg-line"} disabled:opacity-50`}
        title={isPublished ? "প্রকাশিত — ক্লিক করলে লুকাবে" : "অপ্রকাশিত — ক্লিক করলে প্রকাশ হবে"}
      >
        <span
          className={`absolute top-0.5 h-4 w-4 rounded-full bg-ink transition-all ${isPublished ? "left-4.5" : "left-0.5"}`}
        />
      </button>
      <div className="flex items-center gap-1">
        <Link href={`/product/${slug}`} target="_blank" className="p-1.5 text-mist hover:text-gold" title="সাইটে দেখুন">
          <ExternalLink className="h-4 w-4" aria-hidden />
        </Link>
        <Link href={`/admin/products/${id}/edit`} className="p-1.5 text-mist hover:text-gold" title="এডিট">
          <Pencil className="h-4 w-4" aria-hidden />
        </Link>
        <button type="button" onClick={archive} disabled={pending} className="p-1.5 text-mist hover:text-bad disabled:opacity-50" title="আর্কাইভ">
          <Archive className="h-4 w-4" aria-hidden />
        </button>
      </div>
      {error && <span className="font-bangla text-xs text-bad">{error}</span>}
    </div>
  );
}
