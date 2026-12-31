// Admin area layout: server-side role check + sidebar (desktop) /
// top nav (mobile). The login page itself is excluded via its own route.
import type { ReactNode } from "react";
import Link from "next/link";
import { auth, signOut } from "@/auth";
import { Package, LayoutDashboard, LogOut } from "lucide-react";

export const dynamic = "force-dynamic";

const navItems = [
  { href: "/admin/products", label: "Products", icon: Package },
];

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const session = await auth();
  const isAdmin = session?.user?.role === "admin";
  // The login page must render without a session; every admin page ALSO
  // calls requireAdminPage() itself — this layout only shows/hides the nav.
  if (!isAdmin) {
    return <>{children}</>;
  }

  return (
    <div className="mx-auto flex min-h-[70vh] w-full max-w-7xl flex-col md:flex-row">
      <aside className="shrink-0 border-b border-line bg-coal md:w-56 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 px-4 py-4 md:py-6">
          <LayoutDashboard className="h-4 w-4 text-gold" aria-hidden />
          <span className="text-sm uppercase tracking-[0.2em] text-gold">Admin</span>
        </div>
        <nav className="flex gap-1 px-2 pb-3 md:flex-col md:pb-6" aria-label="Admin">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-2 rounded-xs px-3 py-2 text-sm text-mist transition-colors hover:bg-raised hover:text-gold"
            >
              <item.icon className="h-4 w-4" aria-hidden />
              {item.label}
            </Link>
          ))}
          <span className="hidden items-center gap-2 px-3 py-2 text-sm text-line md:flex" title="ফেজ ৩-এ আসছে">
            Orders &middot; ফেজ ৩
          </span>
          <form
            action={async () => {
              "use server";
              await signOut({ redirectTo: "/admin/login" });
            }}
          >
            <button
              type="submit"
              className="flex items-center gap-2 rounded-xs px-3 py-2 text-sm text-mist transition-colors hover:bg-raised hover:text-bad"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              Logout
            </button>
          </form>
        </nav>
      </aside>
      <div className="min-w-0 flex-1 px-4 py-6 md:px-8">{children}</div>
    </div>
  );
}
