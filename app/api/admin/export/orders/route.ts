// CSV export of orders — admin only. Optional ?from=YYYY-MM-DD&to=YYYY-MM-DD.
import { auth } from "@/auth";
import { assertAdmin } from "@/lib/adminAssert";
import { ordersCsv } from "@/services/adminOrders";
import { reportRangeSchema } from "@/validators/admin";

export const dynamic = "force-dynamic";

export async function GET(request: Request): Promise<Response> {
  try {
    assertAdmin(await auth());
  } catch {
    // Non-admins (and visitors) are sent to the home page.
    return Response.redirect(new URL("/", request.url), 302);
  }

  const url = new URL(request.url);
  const parsed = reportRangeSchema.safeParse({
    from: url.searchParams.get("from") ?? undefined,
    to: url.searchParams.get("to") ?? undefined,
  });

  let csv: string;
  if (parsed.success) {
    const from = new Date(`${parsed.data.from}T00:00:00+06:00`);
    const to = new Date(new Date(`${parsed.data.to}T00:00:00+06:00`).getTime() + 86_400_000);
    csv = await ordersCsv(from, to);
  } else {
    csv = await ordersCsv();
  }

  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="orders-${new Date().toISOString().slice(0, 10)}.csv"`,
    },
  });
}
