// Optional Telegram alert for new orders. Switched off when env keys are
// missing. A failed alert NEVER fails the order (fire and forget).
import { getEnv } from "@/lib/env";
import { formatTaka } from "@/lib/format";

export interface OrderAlertData {
  orderNumber: string;
  customerName: string;
  phone: string;
  area: string;
  advanceAmount: number;
  codAmount: number;
  method: string;
  trxId: string;
}

export async function sendNewOrderAlert(data: OrderAlertData): Promise<void> {
  const env = getEnv();
  if (!env.TELEGRAM_BOT_TOKEN || !env.TELEGRAM_CHAT_ID) return;

  const text = [
    `🛎 নতুন অর্ডার: ${data.orderNumber}`,
    `ক্রেতা: ${data.customerName} (${data.phone})`,
    `এলাকা: ${data.area === "inside_dhaka" ? "ঢাকার ভিতরে" : "ঢাকার বাইরে"}`,
    `অগ্রিম (${data.method}): ${formatTaka(data.advanceAmount)} | TrxID: ${data.trxId}`,
    `COD: ${formatTaka(data.codAmount)}`,
    `পেমেন্ট যাচাই করতে অ্যাডমিন প্যানেলে যান।`,
  ].join("\n");

  try {
    await fetch(
      `https://api.telegram.org/bot${env.TELEGRAM_BOT_TOKEN}/sendMessage`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chat_id: env.TELEGRAM_CHAT_ID, text }),
        signal: AbortSignal.timeout(4000),
      },
    );
  } catch (err) {
    console.error("Telegram alert failed (order unaffected):", (err as Error).message);
  }
}
