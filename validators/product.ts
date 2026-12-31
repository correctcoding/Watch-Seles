// Zod validation for the admin product form.
import { z } from "zod";
import { objectIdSchema } from "./common";

const imageUrlSchema = z
  .string()
  .regex(
    /^(\/uploads\/[\w.-]+|\/demo\/[\w.-]+|https:\/\/res\.cloudinary\.com\/.+)$/,
    "Invalid image URL",
  );

export const variantInputSchema = z.object({
  sku: z
    .string()
    .trim()
    .regex(/^[A-Za-z0-9_-]{2,40}$/, "SKU: শুধু অক্ষর, সংখ্যা, - এবং _"),
  color: z.string().trim().min(1, "কালার লিখুন").max(60),
  price: z.number().int().min(1, "দাম দিন").max(10_000_000),
  stock: z.number().int().min(0).max(100_000),
});

export const productFormSchema = z.object({
  name: z.string().trim().min(3, "পণ্যের নাম দিন").max(120),
  categoryId: objectIdSchema,
  brand: z.string().trim().max(60).default(""),
  descriptionBn: z.string().trim().max(5000).default(""),
  images: z
    .array(z.object({ url: imageUrlSchema, alt: z.string().max(200).default("") }))
    .max(8),
  variants: z
    .array(variantInputSchema)
    .min(1, "কমপক্ষে ১টি ভ্যারিয়েন্ট দিন")
    .max(10)
    .refine(
      (variants) => new Set(variants.map((v) => v.sku)).size === variants.length,
      "একই SKU দুইবার দেওয়া যাবে না",
    ),
  specs: z
    .array(
      z.object({
        labelBn: z.string().trim().min(1).max(100),
        value: z.string().trim().min(1).max(200),
      }),
    )
    .max(12),
  codAvailable: z.boolean(),
  isPublished: z.boolean(),
  isFeatured: z.boolean(),
  isNewArrival: z.boolean(),
});

export type ProductFormInput = z.infer<typeof productFormSchema>;
