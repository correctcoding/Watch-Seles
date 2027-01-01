// One login page for users AND admin. A logged-in visitor is
// redirected by role: admin → /admin, user → /.
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import LoginForm from "@/components/auth/LoginForm";

export const metadata: Metadata = { title: "Login", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage() {
  const session = await auth();
  if (session?.user?.id) {
    redirect(session.user.role === "admin" ? "/admin" : "/");
  }

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <h1 className="text-center font-display text-3xl">
        <span className="text-gold italic">Login</span>
      </h1>
      <div className="gold-line mx-auto mt-4 mb-8 w-24" aria-hidden />
      <LoginForm />
    </div>
  );
}
