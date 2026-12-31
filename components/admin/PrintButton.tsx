"use client";
// Triggers the browser print dialog.
import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 bg-gold px-5 py-2 text-sm font-medium text-ink hover:bg-gold-bright"
    >
      <Printer className="h-4 w-4" aria-hidden /> Print
    </button>
  );
}
