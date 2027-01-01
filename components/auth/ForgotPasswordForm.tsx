"use client";
// Forgot password: (1) email → code is emailed, (2) code + new password.
// The first step shows the SAME message whether or not the email exists.
import { useState, useTransition } from "react";
import Link from "next/link";
import { requestResetAction, resetPasswordAction } from "@/actions/account";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function ForgotPasswordForm() {
  const [pending, startTransition] = useTransition();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  function requestCode() {
    setError("");
    startTransition(async () => {
      const res = await requestResetAction({ email: email.trim().toLowerCase() });
      if (!res.ok) setError(res.error);
      else setStep(2);
    });
  }

  function doReset() {
    setError("");
    startTransition(async () => {
      const res = await resetPasswordAction({
        email: email.trim().toLowerCase(),
        code: code.trim(),
        newPassword,
        confirmPassword,
      });
      if (!res.ok) setError(res.error);
      else setStep(3);
    });
  }

  if (step === 3)
    return (
      <div className="text-center">
        <p role="status" className="font-bangla text-sm text-ok">
          পাসওয়ার্ড বদলানো হয়েছে। আগের সব লগইন সেশন বাতিল হয়ে গেছে।
        </p>
        <Link
          href="/login"
          className="mt-5 inline-block bg-gold px-8 py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright"
        >
          Login
        </Link>
      </div>
    );

  if (step === 2)
    return (
      <form
        onSubmit={(e) => {
          e.preventDefault();
          doReset();
        }}
        className="space-y-3"
      >
        <p className="font-bangla text-sm text-mist">
          <span className="text-ivory">{email}</span> — এই ঠিকানায় অ্যাকাউন্ট
          থাকলে ৬ সংখ্যার একটি কোড পাঠানো হয়েছে (১০ মিনিট পর্যন্ত কাজ করবে)।
          ইনবক্সে না পেলে Spam ফোল্ডার দেখুন।
        </p>
        <input
          className={inputClass}
          placeholder="৬ সংখ্যার কোড"
          value={code}
          onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
          required
          inputMode="numeric"
          autoComplete="one-time-code"
        />
        <input
          className={inputClass}
          type="password"
          placeholder="নতুন পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          required
          minLength={8}
          autoComplete="new-password"
        />
        <input
          className={inputClass}
          type="password"
          placeholder="নতুন পাসওয়ার্ড আবার লিখুন"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          required
          autoComplete="new-password"
        />
        {error && <p role="alert" className="font-bangla text-sm text-bad">{error}</p>}
        <button
          type="submit"
          disabled={pending}
          className="w-full bg-gold py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright disabled:opacity-50"
        >
          {pending ? "..." : "Set new password"}
        </button>
        <button
          type="button"
          onClick={() => setStep(1)}
          className="w-full py-1 font-bangla text-sm text-mist hover:text-gold"
        >
          কোড পাননি? আবার পাঠান
        </button>
      </form>
    );

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        requestCode();
      }}
      className="space-y-3"
    >
      <p className="font-bangla text-sm text-mist">
        অ্যাকাউন্টের Gmail ঠিকানা দিন — পাসওয়ার্ড রিসেটের কোড পাঠানো হবে।
      </p>
      <input
        className={inputClass}
        type="email"
        placeholder="yourname@gmail.com"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      {error && <p role="alert" className="font-bangla text-sm text-bad">{error}</p>}
      <button
        type="submit"
        disabled={pending}
        className="w-full bg-gold py-3 text-sm font-medium uppercase tracking-widest text-ink hover:bg-gold-bright disabled:opacity-50"
      >
        {pending ? "..." : "Send code"}
      </button>
      <p className="text-center font-bangla text-sm">
        <Link href="/login" className="text-mist hover:text-gold hover:underline">
          ← লগইনে ফিরে যান
        </Link>
      </p>
    </form>
  );
}
