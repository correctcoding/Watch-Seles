// Read (and lazily create) the single store settings document.
import { connectDb } from "@/lib/db";
import { Settings, type SettingsDoc } from "@/models/Settings";

const DEFAULT_INSTRUCTIONS_BN =
  "উপরের নম্বরে Send Money করুন (Payment নয়)। টাকা পাঠানোর পর যে নম্বর থেকে পাঠিয়েছেন সেই নম্বর ও Transaction ID (TrxID) নিচে লিখুন।";

export async function getSettings(): Promise<SettingsDoc> {
  await connectDb();
  const existing = await Settings.findOne({ key: "main" }).lean<SettingsDoc>();
  if (existing) return existing;

  await Settings.updateOne(
    { key: "main" },
    {
      $setOnInsert: {
        bkash: {
          enabled: true,
          number: "01XXXXXXXXX",
          accountType: "personal",
          instructionsBn: DEFAULT_INSTRUCTIONS_BN,
        },
        nagad: {
          enabled: true,
          number: "01XXXXXXXXX",
          accountType: "personal",
          instructionsBn: DEFAULT_INSTRUCTIONS_BN,
        },
        deliveryChargeInsideDhaka: 70,
        deliveryChargeOutsideDhaka: 130,
      },
    },
    { upsert: true },
  );
  return (await Settings.findOne({ key: "main" }).lean<SettingsDoc>())!;
}
