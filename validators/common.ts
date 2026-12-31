// Small shared Zod pieces. Strict string schemas also block MongoDB
// operator injection: only plain strings matching these patterns pass.
import { z } from "zod";

export const bdPhoneSchema = z
  .string()
  .trim()
  .regex(/^01[3-9]\d{8}$/, "সঠিক মোবাইল নম্বর দিন (যেমন 017XXXXXXXX)");

export const objectIdSchema = z
  .string()
  .regex(/^[a-f0-9]{24}$/i, "Invalid id");

export const trxIdSchema = z
  .string()
  .trim()
  .regex(/^[A-Za-z0-9]{6,25}$/, "সঠিক Transaction ID (TrxID) দিন");

/** Escape user text before putting it inside a MongoDB $regex search. */
export function escapeRegex(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
