"use client";
// Registration: name, Gmail, phone, password + confirm.
// The role is NEVER sent from here — the server always assigns "user".
import { useState } from "react";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Loader2 } from "lucide-react";
import { registerAction } from "@/actions/account";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function RegisterForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit() {
    setError("");
    if (password !== confirmPassword) {
      setError("দুটি পাসওয়ার্ড মিলছে না");
      return;
    }
    setPending(true);
    const res = await registerAction({
      name,
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      confirmPassword,
    });
    if (!res.ok) {
      setError(res.error);
      setPending(false);
      return;
    }
    const login = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });
    if (login?.error) {
      router.push("/login");
    } else {
      router.push("/");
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
        placeholder="আপনার নাম"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        autoComplete="name"
      />
      <input
        className={inputClass}
        type="email"
        placeholder="Gmail ঠিকানা (yourname@gmail.com)"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        required
        autoComplete="email"
      />
      <input
        className={inputClass}
        placeholder="ফোন নম্বর (01XXXXXXXXX)"
        value={phone}
        onChange={(e) => setPhone(e.target.value)}
        required
        inputMode="numeric"
        autoComplete="tel"
      />
      <input
        className={inputClass}
        type="password"
        placeholder="পাসওয়ার্ড (কমপক্ষে ৮ অক্ষর)"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        required
        minLength={8}
        autoComplete="new-password"
      />
      <input
        className={inputClass}
        type="password"
        placeholder="পাসওয়ার্ড আবার লিখুন"
        value={confirmPassword}
        onChange={(e) => setConfirmPassword(e.target.value)}
        required
        autoComplete="new-password"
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
        Create Account
      </button>
    </form>
  );
}
