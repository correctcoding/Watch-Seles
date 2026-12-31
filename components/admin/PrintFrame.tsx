// White printable sheet on a dark admin screen. @media print hides the
// site chrome (header/footer/banner/cart) so only the sheet prints.
import type { ReactNode } from "react";
import PrintButton from "./PrintButton";

export default function PrintFrame({ children }: { children: ReactNode }) {
  return (
    <div className="print-area mx-auto max-w-2xl px-4 py-8">
      <style>{`
        @media print {
          body > header, body > footer, .demo-banner, .no-print { display: none !important; }
          body { background: #fff !important; }
          .print-sheet { border: none !important; box-shadow: none !important; }
        }
        .print-sheet { color: #111; background: #fff; }
        .print-sheet table { width: 100%; border-collapse: collapse; }
        .print-sheet th, .print-sheet td { border: 1px solid #bbb; padding: 6px 8px; text-align: left; font-size: 13px; }
      `}</style>
      <div className="no-print mb-4 flex justify-end">
        <PrintButton />
      </div>
      <div className="print-sheet rounded-xs border border-line p-6">{children}</div>
    </div>
  );
}
