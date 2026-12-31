// CSV export of products (all variants) — admin only.
import { auth } from "@/auth";
import { assertAdmin } from "@/lib/adminAssert";
import { productsCsv } from "@/services/adminOrders";

export const dynamic = "force-dynamic";

export async function GET(): Promise<Response> {
  try {
    assertAdmin(await auth());
  } catch {
    return new Response("Forbidden", { status: 403 });
  }

  const csv = await productsCsv();
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="products-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
