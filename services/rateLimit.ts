// MongoDB-backed rate limiting (works on serverless, unlike in-memory).
import { connectDb } from "@/lib/db";
import { RateLimit } from "@/models/RateLimit";

/**
 * Returns true when the caller is ALLOWED, false when over the limit.
 * Example: checkRateLimit("checkout", phone, 5, 3600) → max 5/hour.
 */
export async function checkRateLimit(
  action: string,
  identifier: string,
  maxAttempts: number,
  windowSeconds: number,
): Promise<boolean> {
  await connectDb();
  const key = `${action}:${identifier}`;
  const now = new Date();

  const doc = await RateLimit.findOneAndUpdate(
    { key, expiresAt: { $gt: now } },
    { $inc: { count: 1 } },
    { new: true },
  );

  if (!doc) {
    // No active window — start a new one (upsert handles races).
    await RateLimit.updateOne(
      { key },
      {
        $set: {
          count: 1,
          expiresAt: new Date(now.getTime() + windowSeconds * 1000),
        },
      },
      { upsert: true },
    );
    return true;
  }
  return doc.count <= maxAttempts;
}
