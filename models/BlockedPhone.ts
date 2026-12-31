// Phone numbers blocked by the admin (fake/abusive orders).
import { Schema, model, models, type Model } from "mongoose";

export interface BlockedPhoneDoc {
  phone: string;
  reason: string;
  blockedByName: string;
  createdAt: Date;
}

const blockedPhoneSchema = new Schema<BlockedPhoneDoc>(
  {
    phone: { type: String, required: true, unique: true },
    reason: { type: String, default: "" },
    blockedByName: { type: String, default: "" },
  },
  { timestamps: { createdAt: true, updatedAt: false } },
);

export const BlockedPhone: Model<BlockedPhoneDoc> =
  (models.BlockedPhone as Model<BlockedPhoneDoc>) ||
  model<BlockedPhoneDoc>("BlockedPhone", blockedPhoneSchema);
