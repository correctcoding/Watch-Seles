// Product model. Deleting a product only archives it so old orders stay valid.
// minPrice/totalStock are stored so shop filters and sorting stay fast.
import { Schema, model, models, type Model, type Types } from "mongoose";

export interface VariantDoc {
  sku: string;
  color: string;
  price: number; // whole taka
  compareAtPrice?: number;
  stock: number;
}

export interface ProductImageDoc {
  url: string;
  publicId: string; // Cloudinary id ("" for dev-local files)
  alt: string;
}

export interface ProductDoc {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  sku: string;
  brand: string;
  category: Types.ObjectId;
  categorySlug: string; // denormalized for fast filtering
  descriptionBn: string;
  images: ProductImageDoc[];
  variants: VariantDoc[];
  specs: { labelBn: string; value: string }[];
  badges: string[];
  codAvailable: boolean; // false = full advance payment required
  minPrice: number;
  totalStock: number;
  isPublished: boolean;
  isArchived: boolean;
  isFeatured: boolean;
  isNewArrival: boolean;
  isDemo: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const variantSchema = new Schema<VariantDoc>(
  {
    sku: { type: String, required: true, trim: true },
    color: { type: String, required: true, trim: true },
    price: { type: Number, required: true, min: 1 },
    compareAtPrice: { type: Number },
    stock: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false },
);

const productSchema = new Schema<ProductDoc>(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, trim: true },
    sku: { type: String, default: "", trim: true },
    brand: { type: String, default: "", trim: true },
    category: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    categorySlug: { type: String, required: true, index: true },
    descriptionBn: { type: String, default: "" },
    images: {
      type: [
        new Schema<ProductImageDoc>(
          {
            url: { type: String, required: true },
            publicId: { type: String, default: "" },
            alt: { type: String, default: "" },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    variants: { type: [variantSchema], required: true },
    specs: {
      type: [
        new Schema(
          {
            labelBn: { type: String, required: true },
            value: { type: String, required: true },
          },
          { _id: false },
        ),
      ],
      default: [],
    },
    badges: { type: [String], default: [] },
    codAvailable: { type: Boolean, default: true },
    minPrice: { type: Number, required: true, index: true },
    totalStock: { type: Number, required: true, default: 0 },
    isPublished: { type: Boolean, default: false, index: true },
    isArchived: { type: Boolean, default: false },
    isFeatured: { type: Boolean, default: false },
    isNewArrival: { type: Boolean, default: false },
    isDemo: { type: Boolean, default: false },
  },
  { timestamps: true },
);

productSchema.index({ createdAt: -1 });

/** Keep the cached minPrice/totalStock in sync with variants. */
export function computeDerived(variants: VariantDoc[]): {
  minPrice: number;
  totalStock: number;
} {
  return {
    minPrice: Math.min(...variants.map((v) => v.price)),
    totalStock: variants.reduce((sum, v) => sum + v.stock, 0),
  };
}

export const Product: Model<ProductDoc> =
  (models.Product as Model<ProductDoc>) ||
  model<ProductDoc>("Product", productSchema);
