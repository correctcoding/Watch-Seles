"use client";
// Block / unblock a customer phone number (asks for a reason when blocking).
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setPhoneBlockedAction } from "@/actions/admin";

export default function BlockPhoneButton({
  phone,
  isBlocked,
}: {
  phone: string;
  isBlocked: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    let reason = "";
    if (!isBlocked) {
      const answer = window.prompt(`${phone} ব্লক করার কারণ (ঐচ্ছিক):`);
      if (answer === null) return; // cancelled
      reason = answer;
    } else if (!window.confirm(`${phone} আনব্লক করবেন?`)) {
      return;
    }
    setError("");
    startTransition(async () => {
      const res = await setPhoneBlockedAction({ phone, reason }, !isBlocked);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <span>
      <button
        type="button"
        disabled={pending}
        onClick={toggle}
        className={`font-bangla text-xs hover:underline disabled:opacity-50 ${isBlocked ? "text-ok" : "text-bad"}`}
      >
        {isBlocked ? "আনব্লক" : "ব্লক করুন"}
      </button>
      {error && <span className="ml-2 font-bangla text-xs text-bad">{error}</span>}
    </span>
  );
}
