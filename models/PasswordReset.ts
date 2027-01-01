// Password reset codes. Only a HASH of the 6-digit code is stored.
// One active document per email; expires in 10 minutes; max 5 wrong tries.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface PasswordResetDoc {
  _id: Types.ObjectId;
  email: string;
  codeHash: string;
  expiresAt: Date;
  attempts: number;
  used: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const passwordResetSchema = new Schema<PasswordResetDoc>(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    codeHash: { type: String, required: true },
    expiresAt: { type: Date, required: true },
    attempts: { type: Number, default: 0 },
    used: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// Mongo removes expired docs on its own (TTL, checked about once a minute).
passwordResetSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 3600 });

export const PasswordReset: Model<PasswordResetDoc> =
  (models.PasswordReset as Model<PasswordResetDoc>) ||
  model<PasswordResetDoc>("PasswordReset", passwordResetSchema);
