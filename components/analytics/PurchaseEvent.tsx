"use client";
// Fires the Pixel "Purchase" event once on the order success page.
import { useEffect, useRef } from "react";
import { trackPixel } from "./FbPixel";

export default function PurchaseEvent({
  value,
  orderNumber,
}: {
  value: number;
  orderNumber: string;
}) {
  const fired = useRef(false);
  useEffect(() => {
    if (fired.current) return;
    fired.current = true;
    trackPixel("Purchase", {
      value,
      currency: "BDT",
      content_ids: [orderNumber],
    });
  }, [value, orderNumber]);
  return null;
}
