// Customer registration page.
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import RegisterForm from "@/components/account/RegisterForm";

export const metadata: Metadata = { title: "Create Account" };
export const dynamic = "force-dynamic";

export default async function RegisterPage() {
  const session = await auth();
  if (session?.user) redirect("/account");

  return (
    <div className="mx-auto flex max-w-sm flex-col px-4 py-20">
      <h1 className="text-center font-display text-3xl">
        Create <span className="text-gold italic">Account</span>
      </h1>
      <div className="gold-line mx-auto mt-4 mb-2 w-24" aria-hidden />
      <p className="mb-6 text-center font-bangla text-xs text-mist">
        অ্যাকাউন্ট ছাড়াও অর্ডার করা যায় — অ্যাকাউন্ট থাকলে অর্ডার হিস্ট্রি ও
        পছন্দের তালিকা এক জায়গায় পাবেন।
      </p>
      <RegisterForm />
      <p className="mt-6 text-center font-bangla text-sm text-mist">
        আগেই অ্যাকাউন্ট আছে?{" "}
        <Link href="/admin/login" className="text-gold hover:underline">লগইন করুন</Link>
      </p>
    </div>
  );
}
