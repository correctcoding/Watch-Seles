// Zod schemas for accounts, password reset and reviews.
import { z } from "zod";
import { bdPhoneSchema, objectIdSchema } from "./common";

export const gmailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .max(100)
  .regex(/^[a-z0-9](\.?[a-z0-9_+-])*@gmail\.com$/, "সঠিক Gmail ঠিকানা দিন (yourname@gmail.com)");

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "নাম লিখুন").max(60),
    email: gmailSchema,
    phone: bdPhoneSchema,
    password: z.string().min(8, "পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে").max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "দুটি পাসওয়ার্ড মিলছে না",
    path: ["confirmPassword"],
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

export const requestResetSchema = z.object({ email: gmailSchema });

export const resetPasswordSchema = z
  .object({
    email: gmailSchema,
    code: z.string().trim().regex(/^\d{6}$/, "৬ সংখ্যার কোডটি দিন"),
    newPassword: z.string().min(8, "নতুন পাসওয়ার্ড কমপক্ষে ৮ অক্ষরের হতে হবে").max(100),
    confirmPassword: z.string(),
  })
  .refine((d) => d.newPassword === d.confirmPassword, {
    message: "দুটি পাসওয়ার্ড মিলছে না",
    path: ["confirmPassword"],
  });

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
