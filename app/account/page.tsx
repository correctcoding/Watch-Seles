// Customer account: profile, order history, wishlist, change password.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { getMyOrders, getWishlistIds } from "@/services/account";
import { getProductsByIds } from "@/lib/catalog";
import { statusLabelsBn } from "@/services/orderStatus";
import { formatTaka } from "@/lib/format";
import { formatDhaka } from "@/lib/dates";
import ProductCard from "@/components/product/ProductCard";
import ChangePasswordForm from "@/components/account/ChangePasswordForm";

export const metadata: Metadata = { title: "My Account", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/admin/login");
  if (session.user.role === "admin") redirect("/admin");

  const [orders, wishlistIds] = await Promise.all([
    getMyOrders(session.user.id),
    getWishlistIds(session.user.id),
  ]);
  const wishlistProducts = await getProductsByIds(wishlistIds);

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl">My <span className="text-gold italic">Account</span></h1>
          <p className="mt-1 font-bangla text-sm text-mist">{session.user.name}</p>
        </div>
        <form
          action={async () => {
            "use server";
            await signOut({ redirectTo: "/" });
          }}
        >
          <button type="submit" className="border border-line px-4 py-2 font-bangla text-sm text-mist hover:border-gold hover:text-gold">
            লগআউট
          </button>
        </form>
      </div>

      <section className="mt-8">
        <h2 className="font-bangla text-sm font-semibold text-gold">আমার অর্ডার</h2>
        {orders.length === 0 ? (
          <p className="mt-3 font-bangla text-sm text-mist">
            এখনও কোনো অর্ডার নেই। <Link href="/shop" className="text-gold hover:underline">ঘড়ি দেখুন</Link>
          </p>
        ) : (
          <div className="mt-3 overflow-x-auto rounded-xs border border-line">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className="border-b border-line bg-coal font-bangla text-xs text-mist">
                <tr>
                  <th className="px-3 py-2.5">অর্ডার নম্বর</th>
                  <th className="px-3 py-2.5">মোট</th>
                  <th className="px-3 py-2.5">অবস্থা</th>
                  <th className="px-3 py-2.5">তারিখ</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {orders.map((o) => (
                  <tr key={o.orderNumber}>
                    <td className="px-3 py-2.5 tracking-wider text-gold">{o.orderNumber}</td>
                    <td className="px-3 py-2.5">{formatTaka(o.total)}</td>
                    <td className="px-3 py-2.5 font-bangla text-xs">{statusLabelsBn[o.status]}</td>
                    <td className="px-3 py-2.5 font-bangla text-xs text-mist">{formatDhaka(o.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <p className="mt-2 font-bangla text-xs text-mist">
          বিস্তারিত দেখতে <Link href="/track-order" className="text-gold hover:underline">অর্ডার ট্র্যাক</Link> করুন।
        </p>
      </section>

      <section className="mt-10">
        <h2 className="font-bangla text-sm font-semibold text-gold">পছন্দের তালিকা</h2>
        {wishlistProducts.length === 0 ? (
          <p className="mt-3 font-bangla text-sm text-mist">
            তালিকা খালি — পণ্যের পাশে ♡ চিহ্নে চাপ দিলে এখানে জমা হবে।
          </p>
        ) : (
          <div className="mt-3 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {wishlistProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-10 max-w-sm">
        <h2 className="font-bangla text-sm font-semibold text-gold">পাসওয়ার্ড বদলান</h2>
        <ChangePasswordForm />
      </section>
    </div>
  );
}
