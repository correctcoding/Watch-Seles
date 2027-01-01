"use client";
// Change-password form on the account page.
import { useState, useTransition } from "react";
import { changePasswordAction } from "@/actions/account";

const inputClass =
  "w-full rounded-xs border border-line bg-raised px-3 py-2.5 font-bangla text-sm placeholder:text-mist focus:border-gold focus:outline-none";

export default function ChangePasswordForm() {
  const [pending, startTransition] = useTransition();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);

  function submit() {
    setError("");
    setDone(false);
    startTransition(async () => {
      const res = await changePasswordAction({ currentPassword, newPassword });
      if (!res.ok) setError(res.error);
      else {
        setDone(true);
        setCurrentPassword("");
        setNewPassword("");
      }
    });
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
      className="mt-3 space-y-3"
    >
      <input
        className={inputClass}
        type="password"
        placeholder="বর্তমান পাসওয়ার্ড"
        value={currentPassword}
        onChange={(e) => setCurrentPassword(e.target.value)}
        required
        autoComplete="current-password"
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
      {error && <p role="alert" className="font-bangla text-sm text-bad">{error}</p>}
      {done && <p role="status" className="font-bangla text-sm text-ok">পাসওয়ার্ড বদলানো হয়েছে।</p>}
      <button
        type="submit"
        disabled={pending}
        className="border border-gold px-5 py-2 font-bangla text-sm text-gold hover:bg-gold hover:text-ink disabled:opacity-50"
      >
        {pending ? "সেভ হচ্ছে…" : "পাসওয়ার্ড বদলান"}
      </button>
    </form>
  );
}
