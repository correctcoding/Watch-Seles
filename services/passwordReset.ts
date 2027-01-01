// Forgot-password rules: 6-digit emailed code, stored only as a hash,
// 10-minute expiry, single use, max 5 wrong tries, request rate limited.
// The caller ALWAYS shows the same message whether or not the email exists.
import crypto from "node:crypto";
import bcrypt from "bcryptjs";
import { connectDb } from "@/lib/db";
import { User } from "@/models/User";
import { PasswordReset } from "@/models/PasswordReset";
import { checkRateLimit } from "./rateLimit";
import { sendPasswordResetEmail } from "./mailer";

export class ResetError extends Error {}

const CODE_TTL_MS = 10 * 60 * 1000; // 10 minutes
const MAX_ATTEMPTS = 5;
const BCRYPT_ROUNDS = 10;

const INVALID_CODE_MSG =
  "কোডটি ভুল অথবা মেয়াদ শেষ। আবার নতুন কোড চেয়ে নিন।";

/** Step 1: request a code. Silently does nothing for unknown emails. */
export async function requestPasswordReset(email: string): Promise<void> {
  await connectDb();
  const normalized = email.trim().toLowerCase();

  // At most 3 code requests per email per 15 minutes.
  const allowed = await checkRateLimit("pwreset", normalized, 3, 900);
  if (!allowed) return; // same silence — no information leak

  const user = await User.findOne({ email: normalized }).lean();
  if (!user) return; // same response whether or not the account exists

  const code = crypto.randomInt(100000, 1000000).toString(); // 6 digits
  await PasswordReset.findOneAndUpdate(
    { email: normalized },
    {
      $set: {
        codeHash: await bcrypt.hash(code, BCRYPT_ROUNDS),
        expiresAt: new Date(Date.now() + CODE_TTL_MS),
        attempts: 0,
        used: false,
      },
    },
    { upsert: true },
  );

  try {
    await sendPasswordResetEmail(normalized, code);
  } catch (err) {
    // Email failure must never reveal anything to the visitor.
    console.error("reset email failed:", (err as Error).message);
  }
}

/** Step 2: verify the code and set the new password. Single use. */
export async function resetPassword(
  email: string,
  code: string,
  newPassword: string,
): Promise<void> {
  await connectDb();
  const normalized = email.trim().toLowerCase();

  const doc = await PasswordReset.findOne({ email: normalized });
  if (!doc || doc.used || doc.expiresAt.getTime() < Date.now())
    throw new ResetError(INVALID_CODE_MSG);
  if (doc.attempts >= MAX_ATTEMPTS)
    throw new ResetError("অনেকবার ভুল চেষ্টা হয়েছে — নতুন কোড চেয়ে নিন।");

  const ok = await bcrypt.compare(code, doc.codeHash);
  if (!ok) {
    await PasswordReset.updateOne({ _id: doc._id }, { $inc: { attempts: 1 } });
    throw new ResetError(INVALID_CODE_MSG);
  }

  // Mark used FIRST (atomically) so the code can never work twice.
  const marked = await PasswordReset.updateOne(
    { _id: doc._id, used: false },
    { $set: { used: true } },
  );
  if (marked.modifiedCount !== 1) throw new ResetError(INVALID_CODE_MSG);

  // New password + bump sessionVersion → every old session logs out.
  await User.updateOne(
    { email: normalized },
    {
      $set: {
        passwordHash: await bcrypt.hash(newPassword, 12),
        mustChangePassword: false,
      },
      $inc: { sessionVersion: 1 },
    },
  );
}
