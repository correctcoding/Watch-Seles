// ONE storage interface for product images.
// - Cloudinary keys present → Cloudinary (implementation lands in phase 3)
// - No keys + development    → local folder (lib/dev/localImageStorage)
// - No keys + production     → clear error, NEVER a silent fallback
import { getEnv, isProduction } from "./env";

export interface SavedImage {
  url: string;
  publicId: string;
}

export interface ImageStorage {
  save(buffer: Buffer, extension: string): Promise<SavedImage>;
}

export async function getImageStorage(): Promise<ImageStorage> {
  const env = getEnv();
  const hasCloudinary =
    !!env.CLOUDINARY_CLOUD_NAME && !!env.CLOUDINARY_API_KEY && !!env.CLOUDINARY_API_SECRET;

  if (hasCloudinary) {
    throw new Error(
      "Cloudinary is configured but the integration ships in Phase 3. Remove the CLOUDINARY_* variables for now.",
    );
  }
  if (isProduction()) {
    throw new Error(
      "Image storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY and CLOUDINARY_API_SECRET.",
    );
  }
  const { localImageStorage } = await import("./dev/localImageStorage");
  return localImageStorage;
}
