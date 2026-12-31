"use server";
// Admin-only image upload with type and size limits.
// Goes through the single storage interface (dev: local folder;
// production: Cloudinary — enforced in lib/storage.ts).

import { requireAdminAction, NotAdminError } from "@/lib/adminGuard";
import { getImageStorage } from "@/lib/storage";

const MAX_BYTES = 4 * 1024 * 1024; // 4 MB
const ALLOWED: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

type Result = { ok: true; url: string } | { ok: false; error: string };

export async function uploadImageAction(formData: FormData): Promise<Result> {
  try {
    await requireAdminAction();
    const file = formData.get("file");
    if (!(file instanceof File)) return { ok: false, error: "ফাইল পাওয়া যায়নি।" };

    const extension = ALLOWED[file.type];
    if (!extension)
      return { ok: false, error: "শুধু JPG, PNG বা WebP ছবি দেওয়া যাবে।" };
    if (file.size > MAX_BYTES)
      return { ok: false, error: "ছবি সর্বোচ্চ 4 MB হতে পারবে।" };

    const storage = await getImageStorage();
    const buffer = Buffer.from(await file.arrayBuffer());
    const saved = await storage.save(buffer, extension);
    return { ok: true, url: saved.url };
  } catch (err) {
    if (err instanceof NotAdminError)
      return { ok: false, error: "আপনার অ্যাডমিন অনুমতি নেই।" };
    console.error("uploadImageAction:", (err as Error).message);
    return { ok: false, error: "ছবি আপলোড করা যায়নি।" };
  }
}
