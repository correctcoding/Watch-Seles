// Wishlist — one document per logged-in user holding product ids.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface WishlistDoc {
  _id: Types.ObjectId;
  user: Types.ObjectId;
  products: Types.ObjectId[];
  updatedAt: Date;
}

const wishlistSchema = new Schema<WishlistDoc>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    products: { type: [Schema.Types.ObjectId], ref: "Product", default: [] },
  },
  { timestamps: true },
);

export const Wishlist: Model<WishlistDoc> =
  (models.Wishlist as Model<WishlistDoc>) ||
  model<WishlistDoc>("Wishlist", wishlistSchema);
