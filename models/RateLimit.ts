// Serverless-safe rate limiting: counters stored in MongoDB with a TTL index,
// because in-memory limits reset on every serverless cold start.
import { Schema, model, models, type Model } from "mongoose";

export interface RateLimitDoc {
  key: string; // e.g. "checkout:01712345678"
  count: number;
  expiresAt: Date;
}

const rateLimitSchema = new Schema<RateLimitDoc>({
  key: { type: String, required: true, unique: true },
  count: { type: Number, default: 0 },
  expiresAt: { type: Date, required: true },
});

// MongoDB removes expired documents automatically.
rateLimitSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });

export const RateLimit: Model<RateLimitDoc> =
  (models.RateLimit as Model<RateLimitDoc>) ||
  model<RateLimitDoc>("RateLimit", rateLimitSchema);
