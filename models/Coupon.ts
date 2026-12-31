// Coupon model: percent or fixed discount with expiry, minimum order,
// usage limit. usedCount is incremented inside the checkout transaction.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface CouponDoc {
  _id: Types.ObjectId;
  code: string;
  type: "percent" | "fixed";
  value: number;
  minOrder: number;
  expiresAt?: Date;
  usageLimit?: number;
  usedCount: number;
  isActive: boolean;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const couponSchema = new Schema<CouponDoc>(
  {
    code: { type: String, required: true, unique: true, uppercase: true, trim: true },
    type: { type: String, enum: ["percent", "fixed"], required: true },
    value: { type: Number, required: true, min: 1 },
    minOrder: { type: Number, default: 0 },
    expiresAt: { type: Date },
    usageLimit: { type: Number },
    usedCount: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Coupon: Model<CouponDoc> =
  (models.Coupon as Model<CouponDoc>) || model<CouponDoc>("Coupon", couponSchema);
