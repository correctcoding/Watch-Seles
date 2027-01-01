"use client";
// Hide / show a review (admin moderation).
import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { setReviewHiddenAction } from "@/actions/admin";

export default function ReviewRowActions({
  reviewId,
  isHidden,
}: {
  reviewId: string;
  isHidden: boolean;
}) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function toggle() {
    setError("");
    startTransition(async () => {
      const res = await setReviewHiddenAction(reviewId, !isHidden);
      if (!res.ok) setError(res.error);
      else router.refresh();
    });
  }

  return (
    <span className="flex items-center gap-2">
      {error && <span className="font-bangla text-xs text-bad">{error}</span>}
      <button
        type="button"
        disabled={pending}
        onClick={toggle}
        className={`font-bangla text-xs hover:underline disabled:opacity-50 ${isHidden ? "text-ok" : "text-bad"}`}
      >
        {isHidden ? "আবার দেখান" : "লুকান"}
      </button>
    </span>
  );
}
