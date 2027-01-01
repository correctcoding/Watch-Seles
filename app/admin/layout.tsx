// Admin area layout: server-side role check + sidebar (desktop) /
// scrollable top nav (mobile). Every admin page ALSO calls requireAdminPage().
import type { ReactNode } from "react";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth, signOut } from "@/auth";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { TriangleAlert } from "lucide-react";
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  TicketPercent,
  FolderTree,
  Users,
  BarChart3,
  Settings,
  ScrollText,
  MessageSquare,
  LogOut,
} from "lucide-react";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/orders", label: "Orders", icon: ShoppingCart },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/coupons", label: "Coupons", icon: TicketPercent },
  { href: "/admin/categories", label: "Categories", icon: FolderTree },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/reviews", label: "Reviews", icon: MessageSquare },
  { href: "/admin/reports", label: "Reports", icon: BarChart3 },
  { href: "/admin/settings", label: "Settings", icon: Settings },
  { href: "/admin/audit", label: "Audit Log", icon: ScrollText },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const isAdmin = session?.user?.id && session.user.role === "admin";
  if (!isAdmin) redirect("/"); // non-admins (and visitors) never see /admin

  // Warn until the seeded default password has been changed.
  await connectDb();
  const adminDoc = await User.findById(session.user.id)
    .select("mustChangePassword")
    .lean();

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-7xl flex-col md:flex-row">
      <aside className="shrink-0 border-b border-line bg-coal md:w-56 md:border-b-0 md:border-r">
        <div className="hidden items-center gap-2 px-4 py-6 md:flex">
          <LayoutDashboard className="h-4 w-4 text-gold" aria-hidden />
          <span className="text-sm uppercase tracking-[0.2em] text-gold">Admin</span>
        </div>
        <nav
          className="flex gap-1 overflow-x-auto px-2 py-2 md:flex-col md:overflow-visible md:pb-6"
          aria-label="Admin"
        >
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex shrink-0 items-center gap-2 rounded-xs px-3 py-2 text-sm text-mist transition-colors hover:bg-raised hover:text-gold"
            >
              <item.icon className="h-4 w-4" aria-hidden />
              {item.label}
            </Link>
          ))}
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/login" });
            }}
          >
            <button
              type="submit"
              className="flex shrink-0 items-center gap-2 rounded-xs px-3 py-2 text-sm text-mist transition-colors hover:bg-raised hover:text-bad"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Logout
            </button>
          </form>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-6 md:px-8">
        {adminDoc?.mustChangePassword && (
          <div className="mb-5 flex items-start gap-3 rounded-xs border border-gold bg-gold/10 p-4">
            <TriangleAlert className="mt-0.5 h-4 w-4 shrink-0 text-gold" aria-hidden />
            <p className="font-bangla text-sm text-gold">
              আপনি এখনো সিড করা ডিফল্ট পাসওয়ার্ড ব্যবহার করছেন — এটা নিরাপদ নয়।{" "}
              <Link href="/admin/settings" className="underline">
                Settings থেকে এখনই পাসওয়ার্ড বদলান।
              </Link>
            </p>
          </div>
        )}
        {children}
      </div>
    </div>
  );
}
