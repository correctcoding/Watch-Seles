// Category model: men's, women's, couple sets, smartwatches, ...
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface CategoryDoc {
  _id: Types.ObjectId;
  name: string; // English, shown in menus
  nameBn: string; // Bangla label
  slug: string;
  image: string;
  sortOrder: number;
  isActive: boolean;
  isDemo: boolean; // seeded demo data — removed by `npm run seed:remove`
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<CategoryDoc>(
  {
    name: { type: String, required: true, trim: true },
    nameBn: { type: String, default: "" },
    slug: { type: String, required: true, unique: true, trim: true },
    image: { type: String, default: "" },
    sortOrder: { type: Number, default: 0 },
    isActive: { type: Boolean, default: true },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const Category: Model<CategoryDoc> =
  (models.Category as Model<CategoryDoc>) ||
  model<CategoryDoc>("Category", categorySchema);
