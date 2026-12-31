// DEV ONLY — saves uploaded images to public/uploads/ so the owner can test
// the admin panel without a Cloudinary account. Production always uses
// Cloudinary (lib/storage.ts enforces this).
import { mkdir, writeFile } from "fs/promises";
import { randomBytes } from "crypto";
import path from "path";
import type { ImageStorage } from "../storage";

export const localImageStorage: ImageStorage = {
  async save(buffer, extension) {
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const name = `${Date.now()}-${randomBytes(4).toString("hex")}.${extension}`;
    await writeFile(path.join(dir, name), buffer);
    return { url: `/uploads/${name}`, publicId: "" };
  },
};
