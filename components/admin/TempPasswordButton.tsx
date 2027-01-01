"use client";
// Admin gives a customer a temporary password (shown once, never stored).
import { useState, useTransition } from "react";
import { setTempPasswordAction } from "@/actions/admin";

export default function TempPasswordButton({ phone }: { phone: string }) {
  const [pending, startTransition] = useTransition();
  const [temp, setTemp] = useState("");
  const [error, setError] = useState("");

  function reset() {
    if (!window.confirm(`${phone} এর জন্য নতুন অস্থায়ী পাসওয়ার্ড বানাবেন?`)) return;
    setError("");
    startTransition(async () => {
      const res = await setTempPasswordAction(phone);
      if (!res.ok) setError(res.error);
      else setTemp(res.tempPassword);
    });
  }

  if (temp)
    return (
      <span className="font-bangla text-xs">
        <span className="text-mist">নতুন পাসওয়ার্ড: </span>
        <code className="rounded-xs bg-raised px-1.5 py-0.5 text-gold">{temp}</code>
        <span className="ml-1 text-mist">(এখনই কাস্টমারকে দিন — আর দেখা যাবে না)</span>
      </span>
    );

  return (
    <span>
      <button
        type="button"
        disabled={pending}
        onClick={reset}
        className="font-bangla text-xs text-gold hover:underline disabled:opacity-50"
      >
        অস্থায়ী পাসওয়ার্ড
      </button>
      {error && <span className="ml-2 font-bangla text-xs text-bad">{error}</span>}
    </span>
  );
}
