// Zod schemas for customer accounts and reviews.
import { z } from "zod";
import { bdPhoneSchema, objectIdSchema } from "./common";

export const registerSchema = z.object({
  name: z.string().trim().min(2, "নাম লিখুন").max(60),
  phone: bdPhoneSchema,
  password: z
    .string()
    .min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    .max(100),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "বর্তমান পাসওয়ার্ড দিন"),
  newPassword: z
    .string()
    .min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে")
    .max(100),
});
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

export const reviewSchema = z.object({
  productId: objectIdSchema,
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SC-[A-Z0-9]{4}-[A-Z0-9]{4}$/, "সঠিক অর্ডার নম্বর দিন (যেমন SC-XXXX-XXXX)"),
  phone: bdPhoneSchema,
  rating: z.number().int().min(1).max(5),
  text: z.string().trim().min(10, "কমপক্ষে ১০ অক্ষরের মন্তব্য লিখুন").max(1000),
});
export type ReviewInput = z.infer<typeof reviewSchema>;
