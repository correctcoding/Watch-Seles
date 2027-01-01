"use client";
// One login form for everyone (email + password).
// After login the server-known role decides: admin → /admin, user → /.
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { getSession, signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    setError("");
    setPending(true);
    const res = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    if (res?.error) {
      setError("ইমেইল বা পাসওয়ার্ড ভুল, অথবা অনেকবার চেষ্টা হয়েছে।");
      setPending(false);
    } else {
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
        type="email"
        placeholder="ইমেইল (yourname@gmail.com)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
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
      <div className="flex justify-between pt-1 font-bangla text-sm">
        <Link href="/register" className="text-gold hover:underline">
          Create account
        </Link>
        <Link href="/forgot-password" className="text-mist hover:text-gold hover:underline">
          Forgot password?
        </Link>
      </div>
    </form>
  );
}
