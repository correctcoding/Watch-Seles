// Checkout input validation. The server trusts NOTHING from the browser
// except identities (product ids, SKUs) and quantities — prices come from DB.
import { z } from "zod";
import { bdPhoneSchema, objectIdSchema, trxIdSchema } from "./common";

export const checkoutItemSchema = z.object({
  productId: objectIdSchema,
  sku: z.string().trim().min(1).max(40),
  quantity: z.number().int().min(1).max(10),
});

export const checkoutSchema = z.object({
  name: z.string().trim().min(3, "আপনার নাম লিখুন").max(60),
  phone: bdPhoneSchema,
  address: z
    .string()
    .trim()
    .min(10, "সম্পূর্ণ ঠিকানা লিখুন (বাসা, রোড, থানা, জেলা)")
    .max(500),
  area: z.enum(["inside_dhaka", "outside_dhaka"]),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{0,30}$/, "কুপন কোডে শুধু অক্ষর ও সংখ্যা")
    .optional()
    .default(""),
  paymentMethod: z.enum(["bkash", "nagad"]),
  senderNumber: bdPhoneSchema,
  trxId: trxIdSchema,
  idempotencyKey: z.string().uuid(),
  items: z.array(checkoutItemSchema).min(1, "কার্ট খালি").max(20),
});

export type CheckoutInput = z.infer<typeof checkoutSchema>;

export const quoteSchema = z.object({
  items: z.array(checkoutItemSchema).min(1).max(20),
  couponCode: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z0-9-]{0,30}$/)
    .optional()
    .default(""),
  area: z.enum(["inside_dhaka", "outside_dhaka"]),
});

export type QuoteInput = z.infer<typeof quoteSchema>;

export const trackOrderSchema = z.object({
  orderNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^SC-[A-Z2-9]{4}-[A-Z2-9]{4}$/, "সঠিক অর্ডার নম্বর দিন (যেমন SC-AB12-CD34)"),
  phone: bdPhoneSchema,
});
