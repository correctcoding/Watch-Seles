// Forgot password page: email → 6-digit code → new password.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";

export const metadata: Metadata = { title: "Forgot Password", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function ForgotPasswordPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect(session.user.role === "admin" ? "/admin" : "/");
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <h1 className="text-center font-display text-3xl">
        Forgot <span className="text-gold italic">Password</span>
      </h1>
      <div className="gold-line mx-auto mt-4 mb-8 w-24" aria-hidden />
      <ForgotPasswordForm />
    </div>
  );
}
