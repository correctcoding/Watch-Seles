// Admin login page.
import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";

export const metadata: Metadata = { title: "Admin Login", robots: { index: false } };

export default function AdminLoginPage() {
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
