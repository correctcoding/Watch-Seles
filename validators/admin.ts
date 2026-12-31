// Zod schemas for admin forms (orders, coupons, categories, settings).
import { z } from "zod";
import { bdPhoneSchema, objectIdSchema } from "./common";
import { ORDER_STATUSES } from "@/models/Order";

export const statusChangeSchema = z.object({
  orderId: objectIdSchema,
  to: z.enum(ORDER_STATUSES),
  note: z.string().trim().max(300).optional(),
  advanceOutcome: z.enum(["kept", "refunded"]).optional(),
});

export const courierSchema = z.object({
  orderId: objectIdSchema,
  courierName: z.string().trim().max(60),
  trackingCode: z.string().trim().max(60),
});

export const adminNoteSchema = z.object({
  orderId: objectIdSchema,
  adminNote: z.string().trim().max(1000),
});

export const couponSchema = z.object({
  code: z.string().trim().toUpperCase().regex(/^[A-Z0-9-]{3,30}$/, "কোড: ৩-৩০টি অক্ষর/সংখ্যা"),
  type: z.enum(["percent", "fixed"]),
  value: z.number().int().min(1).max(100_000),
  minOrder: z.number().int().min(0).max(10_000_000),
  expiresAt: z.string().optional().default(""), // "YYYY-MM-DD" or ""
  usageLimit: z.number().int().min(0).max(1_000_000), // 0 = unlimited
  isActive: z.boolean(),
});

export const categorySchema = z.object({
  name: z.string().trim().min(2).max(60),
  nameBn: z.string().trim().max(60).default(""),
  slug: z.string().trim().regex(/^[a-z0-9-]{2,40}$/, "slug: ছোট হাতের অক্ষর, সংখ্যা ও -"),
  sortOrder: z.number().int().min(0).max(999),
  isActive: z.boolean(),
});

export const blockPhoneSchema = z.object({
  phone: bdPhoneSchema,
  reason: z.string().trim().max(200).default(""),
});

const channelSchema = z.object({
  enabled: z.boolean(),
  number: z.string().trim().regex(/^(01[3-9]\d{8})?$/, "সঠিক নম্বর দিন বা খালি রাখুন"),
  accountType: z.enum(["personal", "agent", "merchant"]),
  instructionsBn: z.string().trim().max(1000),
});

export const settingsSchema = z.object({
  bkash: channelSchema,
  nagad: channelSchema,
  deliveryChargeInsideDhaka: z.number().int().min(0).max(10_000),
  deliveryChargeOutsideDhaka: z.number().int().min(0).max(10_000),
  whatsappNumber: z.string().trim().regex(/^(01[3-9]\d{8})?$/, "সঠিক নম্বর দিন বা খালি রাখুন"),
  phoneNumber: z.string().trim().max(20),
  address: z.string().trim().max(300),
  facebookUrl: z.string().trim().max(300),
  currentPassword: z.string().min(1, "নিরাপত্তার জন্য আপনার পাসওয়ার্ড দিন"),
});

export const reportRangeSchema = z.object({
  from: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  to: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
