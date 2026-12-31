"use client";
// Credentials login form (phone/email + password). If the page runs inside
// an iframe (e.g. a preview panel) the browser may block login cookies, so
// we detect that and offer an "open in new tab" escape hatch.

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { ExternalLink, Loader2 } from "lucide-react";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function LoginForm() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [inIframe, setInIframe] = useState(false);
  const [pageUrl, setPageUrl] = useState("");

  useEffect(() => {
    // Browser-only check (window is unavailable during SSR), so this must
    // run in an effect after mount — same hydration pattern as CartProvider.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setInIframe(
      (() => {
        try {
          return window.self !== window.top;
        } catch {
          return true; // cross-origin parent → definitely an iframe
        }
      })(),
    );
    setPageUrl(window.location.href);
  }, []);

  async function submit() {
    setError("");
    setPending(true);
    const res = await signIn("credentials", {
      identifier: identifier.trim(),
      password,
      redirect: false,
    });
    if (res?.error) {
      setError(
        inIframe
          ? "লগইন হয়নি। এই পেজটা একটা ফ্রেমের ভিতরে চলছে — আপনার ব্রাউজার এখানে লগইন কুকি ব্লক করতে পারে। নিচের বাটন দিয়ে নতুন ট্যাবে খুলে চেষ্টা করুন।"
          : "ফোন/ইমেইল বা পাসওয়ার্ড ভুল, অথবা অনেকবার চেষ্টা হয়েছে।",
      );
      setPending(false);
    } else {
      // Route by role: admins go to the admin panel, regular customers
      // stay on the storefront (customer account pages arrive in phase 4).
      const session = await getSession();
      router.push(session?.user?.role === "admin" ? "/admin" : "/");
      router.refresh();
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        void submit();
      }}
      className="space-y-3"
    >
      <input
        className={inputClass}
        placeholder="ফোন নম্বর বা ইমেইল"
        value={identifier}
        onChange={(e) => setIdentifier(e.target.value)}
        required
        autoComplete="username"
      />
      <input
        className={inputClass}
        type="password"
        placeholder="পাসওয়ার্ড"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        autoComplete="current-password"
      />
      {error && (
        <p role="alert" className="font-bangla text-sm text-bad">{error}</p>
      )}
      <button
        type="submit"
        disabled={pending}
        className="flex w-full items-center justify-center gap-2 bg-gold py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright disabled:opacity-50"
      >
        {pending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden />}
        Login
      </button>

      {inIframe && pageUrl && (
        <div className="rounded-xs border border-gold/40 bg-gold/5 p-3">
          <p className="font-bangla text-xs leading-relaxed text-mist">
            প্রিভিউ ফ্রেমের ভিতরে অনেক ব্রাউজার লগইন কুকি আটকে দেয়। লগইন না
            হলে নতুন ট্যাবে খুলে চেষ্টা করুন:
          </p>
          <a
            href={pageUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 inline-flex items-center gap-1.5 border border-gold px-3 py-1.5 font-bangla text-xs text-gold hover:bg-gold hover:text-ink"
          >
            <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            নতুন ট্যাবে লগইন পেজ খুলুন
          </a>
        </div>
      )}
    </form>
  );
}
