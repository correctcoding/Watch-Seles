// Admin login page. An already-signed-in admin goes straight to the panel;
// a signed-in customer is sent back to the storefront.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const session = await auth();
  if (session?.user) {
    redirect(session.user.role === "admin" ? "/admin" : "/");
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <h1 className="text-center font-display text-3xl">
        Admin <span className="text-gold italic">Login</span>
      </h1>
      <div className="gold-line mx-auto mt-4 mb-8 w-24" aria-hidden />
      <LoginForm />
    </div>
  );
}
