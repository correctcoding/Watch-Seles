// Product reviews — ONLY from real delivered orders (honesty rule).
// A review stores which order proved the purchase; one review per
// order+product so nobody can post twice from the same purchase.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface ReviewDoc {
  _id: Types.ObjectId;
  product: Types.ObjectId;
  orderNumber: string; // the delivered order that proves the purchase
  phone: string; // buyer phone (never shown publicly in full)
  displayName: string;
  rating: number; // 1..5
  text: string;
  isHidden: boolean; // admin can hide an abusive review (audited)
  createdAt: Date;
  updatedAt: Date;
}

const reviewSchema = new Schema<ReviewDoc>(
  {
    product: { type: Schema.Types.ObjectId, ref: "Product", required: true, index: true },
    orderNumber: { type: String, required: true },
    phone: { type: String, required: true },
    displayName: { type: String, required: true, trim: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    text: { type: String, required: true, trim: true, maxlength: 1000 },
    isHidden: { type: Boolean, default: false },
  },
  { timestamps: true },
);

// One review per product per order.
reviewSchema.index({ orderNumber: 1, product: 1 }, { unique: true });
reviewSchema.index({ product: 1, isHidden: 1, createdAt: -1 });

export const Review: Model<ReviewDoc> =
  (models.Review as Model<ReviewDoc>) || model<ReviewDoc>("Review", reviewSchema);
