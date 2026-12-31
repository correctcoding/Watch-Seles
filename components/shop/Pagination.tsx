// Simple link-based pagination that preserves the current filters.
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

interface PaginationProps {
  page: number;
  totalPages: number;
  searchParams: Record<string, string | undefined>;
}

function pageHref(
  searchParams: Record<string, string | undefined>,
  page: number,
): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(searchParams)) {
    if (value && key !== "page") params.set(key, value);
  }
  if (page > 1) params.set("page", String(page));
  const qs = params.toString();
  return qs ? `/shop?${qs}` : "/shop";
}

export default function Pagination({ page, totalPages, searchParams }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <nav className="mt-10 flex items-center justify-center gap-2" aria-label="Pagination">
      {page > 1 && (
        <Link
          href={pageHref(searchParams, page - 1)}
          className="border border-line p-2 text-mist hover:border-gold hover:text-gold"
          aria-label="আগের পেজ"
        >
          <ChevronLeft className="h-4 w-4" aria-hidden />
        </Link>
      )}
      {pages.map((p) =>
        p === page ? (
          <span
            key={p}
            aria-current="page"
            className="border border-gold bg-gold px-3.5 py-1.5 text-sm text-ink"
          >
            {p}
          </span>
        ) : (
          <Link
            key={p}
            href={pageHref(searchParams, p)}
            className="border border-line px-3.5 py-1.5 text-sm text-mist hover:border-gold hover:text-gold"
          >
            {p}
          </Link>
        ),
      )}
      {page < totalPages && (
        <Link
          href={pageHref(searchParams, page + 1)}
          className="border border-line p-2 text-mist hover:border-gold hover:text-gold"
          aria-label="পরের পেজ"
        >
          <ChevronRight className="h-4 w-4" aria-hidden />
        </Link>
      )}
    </nav>
  );
}
